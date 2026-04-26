import sqlite3
import sys
import json
import re
import os

def autoload_nexus_tables(cursor, setup_script):
    """
    Parses NexusCode's human-readable table format with Type-Smart detection.
    """
    blocks = re.split(r'(\w+)\s+table:', setup_script, flags=re.IGNORECASE)
    
    for i in range(1, len(blocks), 2):
        table_name = blocks[i].strip()
        content = blocks[i+1].strip()
        
        lines = content.split('\n')
        cols = []
        rows = []
        is_header = True
        
        for line in lines:
            if '|' in line:
                parts = [p.strip() for p in line.split('|') if p.strip()]
                if not parts: continue
                
                if is_header:
                    cols = parts
                    is_header = False
                else:
                    if len(parts) == len(cols):
                        # Convert to number if possible for Type-Smart support
                        typed_parts = []
                        for p in parts:
                            try:
                                if '.' in p: typed_parts.append(float(p))
                                else: typed_parts.append(int(p))
                            except ValueError:
                                typed_parts.append(p)
                        rows.append(typed_parts)
        
        if cols and rows:
            # Type detection for create table
            type_hints = []
            for j in range(len(cols)):
                first_val = rows[0][j]
                if isinstance(first_val, float): type_hints.append("REAL")
                elif isinstance(first_val, int): type_hints.append("INTEGER")
                else: type_hints.append("TEXT")
            
            col_def = ", ".join([f"`{cols[j]}` {type_hints[j]}" for j in range(len(cols))])
            cursor.execute(f"CREATE TABLE IF NOT EXISTS `{table_name}` ({col_def})")
            placeholders = ", ".join(["?" for _ in cols])
            cursor.executemany(f"INSERT INTO `{table_name}` VALUES ({placeholders})", rows)

def _sqlite_regexp(pattern, string):
    """REGEXP function for SQLite — enables MySQL-style REGEXP queries."""
    if string is None:
        return 0
    return 1 if re.search(pattern, string) else 0

def _sqlite_concat(*args):
    """CONCAT function for SQLite."""
    return "".join([str(a) if a is not None else "" for a in args])

def _sqlite_left(string, length):
    """LEFT function for SQLite."""
    if string is None or length is None: return None
    return str(string)[:int(length)]

def _sqlite_right(string, length):
    """RIGHT function for SQLite."""
    if string is None or length is None: return None
    return str(string)[-int(length):]

def _sqlite_substring(*args):
    """SUBSTRING function for SQLite (1-indexed)."""
    if len(args) < 2: return None
    string = args[0]
    pos = args[1]
    if string is None or pos is None: return None
    pos = int(pos)
    # MySQL SUBSTRING is 1-indexed
    if pos > 0:
        pos -= 1
    elif pos < 0:
        pos = len(string) + pos
    else:
        return ""
    if len(args) == 2:
        return str(string)[pos:]
    else:
        length = int(args[2])
        return str(string)[pos:pos+length]


def _sanitize_mysql_ddl(sql):
    """Convert MySQL-specific DDL into SQLite-compatible SQL."""
    sql = re.sub(r"ENUM\s*\([^)]*\)", "TEXT", sql, flags=re.IGNORECASE)
    sql = re.sub(r"varchar\s*\(\d+\)", "TEXT", sql, flags=re.IGNORECASE)
    sql = re.sub(r"TRUNCATE\s+TABLE\s+\w+\s*;?", "", sql, flags=re.IGNORECASE)
    return sql

def _sanitize_mysql_dml(sql):
    """Convert MySQL-specific DML queries (like DATE_SUB and INTERVAL) to SQLite equivalent."""
    # DATE_SUB(date, INTERVAL X DAY/MONTH/YEAR)
    sql = re.sub(
        r"DATE_SUB\s*\(\s*(.+?)\s*,\s*INTERVAL\s+(\d+)\s+(DAY|MONTH|YEAR|HOUR|MINUTE|SECOND)S?\s*\)",
        r"date(\1, '-\2 \3')",
        sql,
        flags=re.IGNORECASE
    )
    # DATE_ADD
    sql = re.sub(
        r"DATE_ADD\s*\(\s*(.+?)\s*,\s*INTERVAL\s+(\d+)\s+(DAY|MONTH|YEAR|HOUR|MINUTE|SECOND)S?\s*\)",
        r"date(\1, '+\2 \3')",
        sql,
        flags=re.IGNORECASE
    )
    # DATEDIFF(expr1, expr2) -> CAST(julianday(expr1) - julianday(expr2) AS INTEGER)
    sql = re.sub(
        r"DATEDIFF\s*\(\s*(.+?)\s*,\s*(.+?)\s*\)",
        r"CAST(julianday(\1) - julianday(\2) AS INTEGER)",
        sql,
        flags=re.IGNORECASE
    )
    return sql


def execute_sql(db_setup_path, user_sql_path):
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.create_function("REGEXP", 2, _sqlite_regexp)
    conn.create_function("CONCAT", -1, _sqlite_concat)
    conn.create_function("LEFT", 2, _sqlite_left)
    conn.create_function("RIGHT", 2, _sqlite_right)
    conn.create_function("SUBSTRING", -1, _sqlite_substring)
    cursor = conn.cursor()

    try:
        # 1. Prepare Database: Hybrid Loader (Format-Aware)
        setup_script = ""
        if os.path.isfile(db_setup_path):
            with open(db_setup_path, "r", encoding="utf-8") as f:
                setup_script = f.read()

        if setup_script:
            # Sanitize MySQL-specific DDL for SQLite compatibility
            setup_script = _sanitize_mysql_ddl(setup_script)
            
            # Format Detection: Does it look like a Nexus Table?
            is_nexus_table = re.search(r'\w+\s+table:', setup_script, flags=re.IGNORECASE)
            
            try:
                if is_nexus_table:
                    autoload_nexus_tables(cursor, setup_script)
                    sys.stderr.write("[SQL_BOOTSTRAP] Initialized database via Nexus Table Autoloader.\n")
                else:
                    cursor.executescript(setup_script)
                    sys.stderr.write("[SQL_BOOTSTRAP] Initialized database via SQL script.\n")
                
                # Verification: Did we actually create ANY tables?
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
                if not cursor.fetchall():
                    # Silent failure or mismatch - try the other way as last resort
                    if is_nexus_table:
                        cursor.executescript(setup_script)
                        sys.stderr.write("[SQL_BOOTSTRAP] Fallback: Retried via SQL script.\n")
                    else:
                        autoload_nexus_tables(cursor, setup_script)
                        sys.stderr.write("[SQL_BOOTSTRAP] Fallback: Retried via Nexus Table Autoloader.\n")
            except Exception as e:
                # Last ditch fallback: if one failed, try the other
                try:
                    if is_nexus_table:
                        cursor.executescript(setup_script)
                    else:
                        autoload_nexus_tables(cursor, setup_script)
                    sys.stderr.write("[SQL_BOOTSTRAP] Successfully initialized via secondary fallback loader.\n")
                except Exception as ae:
                    sys.stderr.write(f"SQL Bootstrap Error: Setup script failed both loaders.\nFormat was detected as Nexus={bool(is_nexus_table)}\nPrimary Error: {e}\nSecondary Error: {ae}\n")
                    sys.exit(1)

        # 2. Path Resolution: Read the actual user SQL submission
        user_sql = ""
        if os.path.isfile(user_sql_path):
            with open(user_sql_path, "r", encoding="utf-8") as f:
                user_sql = f.read()
        else:
            user_sql = user_sql_path

        # 3. Debug Trace: Log for Error Transparency
        sys.stderr.write(f"[SQL_TRACE] Resolved Core SQL: {repr(user_sql[:200])}...\n")

        # 4. Sanitize input: Strip trailing delimiters and rogue slashes
        user_sql = user_sql.strip()
        # strip ANY trailing slashes or semicolons that aren't inside the block.
        user_sql = re.sub(r'[;\/\s]+$', '', user_sql) 
        user_sql = user_sql.strip()
        
        # Translate standard MySQL functions to SQLite
        user_sql = _sanitize_mysql_dml(user_sql)

        # 5. Check for MySQL-style Procedural blocks (functions/procedures)
        is_procedural = re.search(r"CREATE\s+(FUNCTION|PROCEDURE)", user_sql, re.IGNORECASE)
        
        if is_procedural:
            full_body_match = re.search(r"BEGIN(.*?)END", user_sql, re.IGNORECASE | re.DOTALL)
            func_name_match = re.search(r"CREATE\s+FUNCTION\s+(\w+)", user_sql, re.IGNORECASE)
            
            if full_body_match and func_name_match:
                func_name = func_name_match.group(1)
                body = full_body_match.group(1)
                
                # --- [Universal Variable Resolver] ---
                params_map = {}
                try:
                    # Smart Column Detection for Vars table
                    cursor.execute("SELECT * FROM Vars LIMIT 1")
                    row = cursor.fetchone()
                    if row:
                        col_names = row.keys()
                        if 'name' in [c.lower() for c in col_names] and 'value' in [c.lower() for c in col_names]:
                            # Format: name, value
                            cursor.execute("SELECT name, value FROM Vars")
                            for vry in cursor.fetchall():
                                params_map[vry['name'].lower()] = int(vry['value'])
                        else:
                            # Format: N, ... (column name is the variable name)
                            for c in col_names:
                                params_map[c.lower()] = int(row[c])
                except Exception as ve:
                    # If Vars is missing but code expects it, this is a schema mismatch
                    if "OFFSET N" in body.upper() or "LIMIT N" in body.upper() or "LIMIT N, 1" in body.upper() or "LIMIT 1 OFFSET N" in body.upper():
                        sys.stderr.write(f"SQL Error: 'Vars' table missing or resolution failed. Is this the correct problem for a procedural function? (Details: {ve})\n")
                        sys.exit(1)

                # Handle variable assignments: SET N = N - 1 ;
                for p_name, p_val in params_map.items():
                    assign_pattern = rf"SET\s+{p_name}\s*=\s*{p_name}\s*([-+])\s*(\d+)"
                    assign_match = re.search(assign_pattern, body, re.IGNORECASE)
                    if assign_match:
                        op = assign_match.group(1)
                        val = int(assign_match.group(2))
                        params_map[p_name] = p_val - val if op == '-' else p_val + val

                # --- [Greedy SELECT Extractor] ---
                core_query = ""
                # More robust SELECT extraction: match from SELECT until the first semicolon OR the end of the RETURN statement
                select_match = re.search(r"SELECT\s+.*?(?=\s*;|\s*\)|$)", body, re.IGNORECASE | re.DOTALL)
                if select_match:
                    core_query = select_match.group(0).strip()
                
                if core_query:
                    # Inplace substitution of resolved parameters
                    for p_name, p_val in params_map.items():
                        core_query = re.sub(rf"\b{p_name}\b", str(p_val), core_query, flags=re.IGNORECASE)
                    
                    # Last Check: Are there any unresolved variables like 'N' left?
                    if " N" in core_query.upper() or ",N" in core_query.upper() or "(N" in core_query.upper():
                         sys.stderr.write(f"SQL Error: Unresolved variable detected in query: {core_query}\n")
                         sys.exit(1)

                    sys.stderr.write(f"[SQL_ENGINE] Transpiled Execution: {core_query}\n")
                    cursor.execute(core_query)
                    rows = cursor.fetchall()
                    
                    # --- [Smart Result Formatter] ---
                    try:
                        # Attempt to resolve call args for the key (e.g. getNthHighestSalary(2))
                        cursor.execute("SELECT * FROM Vars LIMIT 1")
                        vrow = cursor.fetchone()
                        if vrow:
                            call_args = ", ".join([str(vrow[c]) for c in vrow.keys()])
                        else:
                            call_args = "..."
                    except:
                        call_args = "..."
                    
                    func_key = f"{func_name}({call_args})"
                    
                    if not rows:
                        # LeetCode expects a single row with null for empty procedural results
                        result = [{func_key: None}]
                    else:
                        result = [{func_key: row[0]} for row in rows]
                    
                    print(json.dumps(result))
                    return
                else:
                    sys.stderr.write("SQL Error: Could not extract a core SELECT query from your BEGIN/END block. Please ensure your function returns a query result.\n")
                    sys.exit(1)
            else:
                 sys.stderr.write("SQL Error: Malformed procedural block. Ensure you have 'CREATE FUNCTION', 'BEGIN', and 'END'.\n")
                 sys.exit(1)

        # 2. Default: Standard SQLite Execution (Sanitized)
        # Check if the sanitized sql still starts with something SQLite can't handle
        if re.match(r"^\s*CREATE\s+(FUNCTION|PROCEDURE)", user_sql, re.IGNORECASE):
             sys.stderr.write("SQL Error: Procedural blocks are only supported via the 'Smart Extractor'. Please verify your syntax.\n")
             sys.exit(1)

        cursor.execute(user_sql)
        rows = cursor.fetchall()
        result = [dict(row) for row in rows]
        print(json.dumps(result))

    except sqlite3.OperationalError as e:
        # Check for table vs schema mismatch
        err_msg = str(e)
        if "no such table" in err_msg:
             sys.stderr.write(f"SQL Schema Error: {err_msg}. Please verify you are using the correct table names for this problem.\n")
        else:
             sys.stderr.write(f"SQL Error: {err_msg}\n")
        sys.exit(1)
    except Exception as e:
        sys.stderr.write(f"SQL Runtime Error: {str(e)}\n")
        sys.exit(1)
    finally:
        conn.close()

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(1)
    execute_sql(sys.argv[1], sys.argv[2])
