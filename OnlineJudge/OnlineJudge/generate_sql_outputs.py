"""
Generate expected outputs for the Top 50 SQL problems.
Run inside the backend container:
  python manage.py shell < generate_sql_outputs.py
"""
import sqlite3
import re
import json
import os
import hashlib
from django.conf import settings
from problem.models import Problem, ProblemType

# Reference solutions for the Top 50 SQL problems (LeetCode)
SOLUTIONS = {
    "SQL-001": "SELECT product_id FROM Products WHERE low_fats = 'Y' AND recyclable = 'Y'",
    "SQL-002": "SELECT name FROM Customer WHERE referee_id != 2 OR referee_id IS NULL",
    "SQL-003": "SELECT name, population, area FROM World WHERE area >= 3000000 OR population >= 25000000",
    "SQL-004": "SELECT DISTINCT author_id AS id FROM Views WHERE author_id = viewer_id ORDER BY id",
    "SQL-005": "SELECT tweet_id FROM Tweets WHERE LENGTH(content) > 15",
    "SQL-006": "SELECT p.product_id, COALESCE(ROUND(SUM(p.price * u.units * 1.0) / SUM(u.units), 2), 0) AS average_price FROM Prices p LEFT JOIN UnitsSold u ON p.product_id = u.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date GROUP BY p.product_id",
    "SQL-007": "SELECT s.sale_date, s.product_id, p.product_name FROM Sales s JOIN Product p ON s.product_id = p.product_id",
    "SQL-008": "SELECT v.customer_id, COUNT(*) AS count_no_trans FROM Visits v LEFT JOIN Transactions t ON v.visit_id = t.visit_id WHERE t.visit_id IS NULL GROUP BY v.customer_id",
    "SQL-009": "SELECT w1.id FROM Weather w1 JOIN Weather w2 ON DATE(w1.recordDate) = DATE(w2.recordDate, '+1 day') WHERE w1.temperature > w2.temperature",
    "SQL-010": "SELECT a1.machine_id, ROUND(AVG(a2.timestamp - a1.timestamp), 3) AS processing_time FROM Activity a1 JOIN Activity a2 ON a1.machine_id = a2.machine_id AND a1.process_id = a2.process_id AND a1.activity_type = 'start' AND a2.activity_type = 'end' GROUP BY a1.machine_id",
    "SQL-011": "SELECT e.name, b.bonus FROM Employee e LEFT JOIN Bonus b ON e.empId = b.empId WHERE b.bonus < 1000 OR b.bonus IS NULL",
    "SQL-012": "SELECT s.student_id, s.student_name, sub.subject_name, COUNT(e.student_id) AS attended_exams FROM Students s CROSS JOIN Subjects sub LEFT JOIN Examinations e ON s.student_id = e.student_id AND sub.subject_name = e.subject_name GROUP BY s.student_id, s.student_name, sub.subject_name ORDER BY s.student_id, sub.subject_name",
    "SQL-013": "SELECT e1.name FROM Employee e1 JOIN (SELECT managerId FROM Employee WHERE managerId IS NOT NULL GROUP BY managerId HAVING COUNT(*) >= 5) m ON e1.id = m.managerId",
    "SQL-014": "SELECT s.user_id, ROUND(COALESCE(SUM(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0 END) / NULLIF(COUNT(c.action), 0), 0), 2) AS confirmation_rate FROM Signups s LEFT JOIN Confirmations c ON s.user_id = c.user_id GROUP BY s.user_id",
    "SQL-015": "SELECT * FROM Cinema WHERE id % 2 = 1 AND description != 'boring' ORDER BY rating DESC",
    "SQL-016": "SELECT p.product_id, COALESCE(ROUND(SUM(p.price * u.units * 1.0) / SUM(u.units), 2), 0) AS average_price FROM Prices p LEFT JOIN UnitsSold u ON p.product_id = u.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date GROUP BY p.product_id",
    "SQL-017": "SELECT p.project_id, ROUND(AVG(e.experience_years * 1.0), 2) AS average_years FROM Project p JOIN Employee e ON p.employee_id = e.employee_id GROUP BY p.project_id",
    "SQL-018": "SELECT r.contest_id, ROUND(COUNT(DISTINCT r.user_id) * 100.0 / (SELECT COUNT(*) FROM Users), 2) AS percentage FROM Register r GROUP BY r.contest_id ORDER BY percentage DESC, r.contest_id",
    "SQL-019": "SELECT query_name, ROUND(AVG(rating * 1.0 / position), 2) AS quality, ROUND(SUM(CASE WHEN rating < 3 THEN 1.0 ELSE 0 END) * 100 / COUNT(*), 2) AS poor_query_percentage FROM Queries WHERE query_name IS NOT NULL GROUP BY query_name",
    "SQL-020": "SELECT SUBSTR(trans_date, 1, 7) AS month, country, COUNT(*) AS trans_count, SUM(CASE WHEN state = 'approved' THEN 1 ELSE 0 END) AS approved_count, SUM(amount) AS trans_total_amount, SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END) AS approved_total_amount FROM Transactions GROUP BY SUBSTR(trans_date, 1, 7), country",
    "SQL-021": "SELECT ROUND(SUM(CASE WHEN d.order_date = d.customer_pref_delivery_date THEN 1.0 ELSE 0 END) * 100 / COUNT(*), 2) AS immediate_percentage FROM Delivery d WHERE (d.customer_id, d.order_date) IN (SELECT customer_id, MIN(order_date) FROM Delivery GROUP BY customer_id)",
    "SQL-022": "SELECT ROUND(COUNT(DISTINCT a2.player_id) * 1.0 / COUNT(DISTINCT a1.player_id), 2) AS fraction FROM (SELECT player_id, MIN(event_date) AS first_login FROM Activity GROUP BY player_id) a1 LEFT JOIN Activity a2 ON a1.player_id = a2.player_id AND DATE(a2.event_date) = DATE(a1.first_login, '+1 day')",
    "SQL-023": "SELECT teacher_id, COUNT(DISTINCT subject_id) AS cnt FROM Teacher GROUP BY teacher_id",
    "SQL-024": "SELECT activity_date AS day, COUNT(DISTINCT user_id) AS active_users FROM Activity WHERE activity_date BETWEEN '2019-06-28' AND '2019-07-27' GROUP BY activity_date",
    "SQL-025": "SELECT s.product_id, s.year AS first_year, s.quantity, s.price FROM Sales s WHERE s.year = (SELECT MIN(s2.year) FROM Sales s2 WHERE s2.product_id = s.product_id)",
    "SQL-026": "SELECT class FROM Courses GROUP BY class HAVING COUNT(student) >= 5",
    "SQL-027": "SELECT user_id, COUNT(follower_id) AS followers_count FROM Followers GROUP BY user_id ORDER BY user_id",
    "SQL-028": "SELECT MAX(num) AS num FROM (SELECT num FROM MyNumbers GROUP BY num HAVING COUNT(*) = 1)",
    "SQL-029": "SELECT customer_id FROM Customer GROUP BY customer_id HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)",
    "SQL-030": "SELECT e1.employee_id, e1.name, COUNT(e2.employee_id) AS reports_count, ROUND(AVG(e2.age)) AS average_age FROM Employees e1 JOIN Employees e2 ON e1.employee_id = e2.reports_to GROUP BY e1.employee_id, e1.name ORDER BY e1.employee_id",
    "SQL-031": "SELECT employee_id, department_id FROM Employee WHERE primary_flag = 'Y' OR employee_id IN (SELECT employee_id FROM Employee GROUP BY employee_id HAVING COUNT(*) = 1)",
    "SQL-032": "SELECT *, CASE WHEN x + y > z AND x + z > y AND y + z > x THEN 'Yes' ELSE 'No' END AS triangle FROM Triangle",
    "SQL-033": "SELECT DISTINCT l1.num AS ConsecutiveNums FROM Logs l1 JOIN Logs l2 ON l1.id = l2.id - 1 JOIN Logs l3 ON l2.id = l3.id - 1 WHERE l1.num = l2.num AND l2.num = l3.num",
    "SQL-034": "SELECT p.product_id, COALESCE((SELECT new_price FROM Products p2 WHERE p2.product_id = p.product_id AND p2.change_date <= '2019-08-16' ORDER BY p2.change_date DESC LIMIT 1), 10) AS price FROM (SELECT DISTINCT product_id FROM Products) p",
    "SQL-035": "SELECT person_name FROM (SELECT person_name, SUM(weight) OVER (ORDER BY turn) AS running_total FROM Queue) t WHERE running_total <= 1000 ORDER BY running_total DESC LIMIT 1",
    "SQL-036": "SELECT 'Low Salary' AS category, COUNT(CASE WHEN income < 20000 THEN 1 END) AS accounts_count FROM Accounts UNION ALL SELECT 'Average Salary', COUNT(CASE WHEN income BETWEEN 20000 AND 50000 THEN 1 END) FROM Accounts UNION ALL SELECT 'High Salary', COUNT(CASE WHEN income > 50000 THEN 1 END) FROM Accounts",
    "SQL-037": "SELECT employee_id FROM Employees WHERE salary < 30000 AND manager_id NOT IN (SELECT employee_id FROM Employees) ORDER BY employee_id",
    "SQL-038": "SELECT CASE WHEN id % 2 = 1 AND id = (SELECT MAX(id) FROM Seat) THEN id WHEN id % 2 = 1 THEN id + 1 ELSE id - 1 END AS id, student FROM Seat ORDER BY id",
    "SQL-039": "SELECT name AS results FROM (SELECT u.name, COUNT(*) AS cnt FROM MovieRating mr JOIN Users u ON mr.user_id = u.user_id GROUP BY u.user_id ORDER BY cnt DESC, u.name LIMIT 1) UNION ALL SELECT title FROM (SELECT m.title, AVG(mr.rating) AS avg_rating FROM MovieRating mr JOIN Movies m ON mr.movie_id = m.movie_id WHERE SUBSTR(mr.created_at, 1, 7) = '2020-02' GROUP BY m.movie_id ORDER BY avg_rating DESC, m.title LIMIT 1)",
    "SQL-040": "SELECT visited_on, (SELECT SUM(amount) FROM Customer c2 WHERE c2.visited_on BETWEEN DATE(c1.visited_on, '-6 days') AND c1.visited_on) AS amount, ROUND((SELECT SUM(amount) FROM Customer c2 WHERE c2.visited_on BETWEEN DATE(c1.visited_on, '-6 days') AND c1.visited_on) * 1.0 / 7, 2) AS average_amount FROM (SELECT DISTINCT visited_on FROM Customer) c1 WHERE (SELECT COUNT(DISTINCT visited_on) FROM Customer c3 WHERE c3.visited_on <= c1.visited_on) >= 7 ORDER BY visited_on",
    "SQL-041": "SELECT id, COUNT(*) AS num FROM (SELECT requester_id AS id FROM RequestAccepted UNION ALL SELECT accepter_id AS id FROM RequestAccepted) t GROUP BY id ORDER BY num DESC LIMIT 1",
    "SQL-042": "SELECT ROUND(SUM(tiv_2016), 2) AS tiv_2016 FROM Insurance WHERE tiv_2015 IN (SELECT tiv_2015 FROM Insurance GROUP BY tiv_2015 HAVING COUNT(*) > 1) AND (lat, lon) NOT IN (SELECT lat, lon FROM Insurance GROUP BY lat, lon HAVING COUNT(*) > 1)",
    "SQL-043": "SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM Employee e JOIN Department d ON e.departmentId = d.id WHERE (SELECT COUNT(DISTINCT e2.salary) FROM Employee e2 WHERE e2.departmentId = e.departmentId AND e2.salary > e.salary) < 3",
    "SQL-044": "SELECT user_id, UPPER(SUBSTR(name, 1, 1)) || LOWER(SUBSTR(name, 2)) AS name FROM Users ORDER BY user_id",
    "SQL-045": "SELECT patient_id, patient_name, conditions FROM Patients WHERE conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%'",
    "SQL-046": "DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email)",
    "SQL-047": "SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee)",
    "SQL-048": "SELECT sell_date, COUNT(DISTINCT product) AS num_sold, GROUP_CONCAT(DISTINCT product ORDER BY product) AS products FROM Activities GROUP BY sell_date ORDER BY sell_date",
    "SQL-049": "SELECT product_name, SUM(unit) AS unit FROM Products p JOIN Orders o ON p.product_id = o.product_id WHERE SUBSTR(o.order_date, 1, 7) = '2020-02' GROUP BY p.product_id HAVING SUM(unit) >= 100",
    "SQL-050": "SELECT * FROM Users WHERE mail REGEXP '^[a-zA-Z][a-zA-Z0-9._-]*@leetcode\\.com$'",
}


def run_sql(setup_sql, query):
    """Execute setup + query in SQLite, return JSON result string."""
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        # SQLite compatibility fixes
        setup_clean = re.sub(r"ENUM\s*\([^)]*\)", "TEXT", setup_sql, flags=re.IGNORECASE)
        setup_clean = re.sub(r"TRUNCATE\s+TABLE\s+\w+\s*;?", "", setup_clean, flags=re.IGNORECASE)
        cursor.executescript(setup_clean)
        
        query_clean = query.strip().rstrip(";").strip()
        
        # Handle DELETE queries (return empty after execution)
        if query_clean.upper().startswith("DELETE"):
            cursor.execute(query_clean)
            conn.commit()
            return json.dumps([])
        
        cursor.execute(query_clean)
        rows = cursor.fetchall()
        result = [dict(r) for r in rows]
        return json.dumps(result)
    except Exception as e:
        return None
    finally:
        conn.close()


# Process each problem
success = 0
failed = 0
problems = Problem.objects.filter(problem_type=ProblemType.sql).order_by("_id")

for p in problems:
    pid = p._id
    solution = SOLUTIONS.get(pid)
    if not solution:
        print(f"⚠️  {pid} - No solution available")
        failed += 1
        continue
    
    tc_dir = os.path.join(settings.TEST_CASE_DIR, p.test_case_id)
    in_path = os.path.join(tc_dir, "1.in")
    out_path = os.path.join(tc_dir, "1.out")
    info_path = os.path.join(tc_dir, "info")
    
    if not os.path.exists(in_path):
        print(f"❌ {pid} - Missing 1.in")
        failed += 1
        continue
    
    with open(in_path, "r") as f:
        setup_sql = f.read()
    
    result = run_sql(setup_sql, solution)
    if result is None:
        print(f"❌ {pid} - Solution execution failed")
        failed += 1
        continue
    
    # Write the expected output
    with open(out_path, "w") as f:
        f.write(result)
    
    # Update the info metadata
    output_bytes = result.encode("utf-8")
    with open(info_path, "r") as f:
        info = json.load(f)
    
    info["test_cases"]["1"]["output_size"] = len(output_bytes)
    info["test_cases"]["1"]["output_md5"] = hashlib.md5(output_bytes).hexdigest()
    info["test_cases"]["1"]["stripped_output_md5"] = hashlib.md5(output_bytes.rstrip()).hexdigest()
    
    with open(info_path, "w") as f:
        json.dump(info, f, indent=2)
    
    parsed = json.loads(result)
    print(f"✅ {pid} - {p.title} ({len(parsed)} rows)")
    success += 1

print(f"\n🏁 Done! Success: {success}, Failed: {failed}")
