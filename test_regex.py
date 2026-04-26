import re

sql = "SELECT activity_date, COUNT(DISTINCT user_id) AS active_users FROM Activity WHERE activity_date BETWEEN DATE_SUB('2019-07-27', INTERVAL 29 DAY) AND '2019-07-27' GROUP BY activity_date;"

def _sanitize_mysql_dml(sql):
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

print("Original:")
print(sql)
print("Sanitized:")
print(_sanitize_mysql_dml(sql))

