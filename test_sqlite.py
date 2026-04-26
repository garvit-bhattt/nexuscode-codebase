import sqlite3

def _sqlite_concat(*args):
    return "".join([str(a) if a is not None else "" for a in args])

def _sqlite_left(string, length):
    if string is None or length is None: return None
    return str(string)[:int(length)]

def _sqlite_right(string, length):
    if string is None or length is None: return None
    return str(string)[-int(length):]

def _sqlite_substring(*args):
    if len(args) < 2: return None
    string = args[0]
    pos = args[1]
    if string is None or pos is None: return None
    pos = int(pos)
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

conn = sqlite3.connect(":memory:")
conn.create_function("CONCAT", -1, _sqlite_concat)
conn.create_function("LEFT", 2, _sqlite_left)
conn.create_function("RIGHT", 2, _sqlite_right)
conn.create_function("SUBSTRING", -1, _sqlite_substring)

cursor = conn.cursor()
cursor.execute("SELECT CONCAT('Hello', ' ', 'World')")
print("CONCAT:", cursor.fetchone()[0])

cursor.execute("SELECT LEFT('HelloWorld', 5)")
print("LEFT:", cursor.fetchone()[0])

cursor.execute("SELECT RIGHT('HelloWorld', 5)")
print("RIGHT:", cursor.fetchone()[0])

cursor.execute("SELECT SUBSTRING('HelloWorld', 2)")
print("SUBSTRING(pos2):", cursor.fetchone()[0])

cursor.execute("SELECT SUBSTRING('HelloWorld', 2, 4)")
print("SUBSTRING(pos2, len4):", cursor.fetchone()[0])

