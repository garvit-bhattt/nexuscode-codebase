from problem.models import Problem, ProblemType

def run():
    editorials = {
        'Recyclable and Low Fat Products': 'SELECT product_id FROM Products WHERE low_fats = "Y" AND recyclable = "Y";',
        'Find Customer Referee': 'SELECT name FROM Customer WHERE referee_id != 2 OR referee_id IS NULL;',
        'Big Countries': 'SELECT name, population, area FROM World WHERE area >= 3000000 OR population >= 25000000;',
        'Article Views I': 'SELECT DISTINCT author_id AS id FROM Views WHERE author_id = viewer_id ORDER BY id ASC;',
        'Invalid Tweets': 'SELECT tweet_id FROM Tweets WHERE LENGTH(content) > 15;',
        'Replace Employee ID With The Unique Identifier': 'SELECT eu.unique_id, e.name FROM Employees e LEFT JOIN EmployeeUNI eu ON e.id = eu.id;',
        'Product Sales Analysis I': 'SELECT p.product_name, s.year, s.price FROM Sales s JOIN Product p ON s.product_id = p.product_id;',
        'Customer Who Visited but Did Not Make Any Transactions': 'SELECT v.customer_id, COUNT(v.visit_id) AS count_no_trans FROM Visits v LEFT JOIN Transactions t ON v.visit_id = t.visit_id WHERE t.transaction_id IS NULL GROUP BY v.customer_id;',
        'Rising Temperature': 'SELECT w1.id FROM Weather w1 JOIN Weather w2 ON DATE(w1.recordDate) = DATE(w2.recordDate, "+1 day") WHERE w1.temperature > w2.temperature;',
        'Average Time of Process per Machine': 'SELECT a1.machine_id, ROUND(AVG(a2.timestamp - a1.timestamp), 3) AS processing_time FROM Activity a1 JOIN Activity a2 ON a1.machine_id = a2.machine_id AND a1.process_id = a2.process_id AND a1.activity_type = "start" AND a2.activity_type = "end" GROUP BY a1.machine_id;',
        'Employee Bonus': 'SELECT e.name, b.bonus FROM Employee e LEFT JOIN Bonus b ON e.empId = b.empId WHERE b.bonus < 1000 OR b.bonus IS NULL;',
        'Students and Examinations': 'SELECT s.student_id, s.student_name, sub.subject_name, COUNT(e.subject_name) AS attended_exams FROM Students s CROSS JOIN Subjects sub LEFT JOIN Examinations e ON s.student_id = e.student_id AND sub.subject_name = e.subject_name GROUP BY s.student_id, sub.subject_name ORDER BY s.student_id, sub.subject_name;',
        'Managers with at Least 5 Direct Reports': 'SELECT name FROM Employee WHERE id IN (SELECT managerId FROM Employee GROUP BY managerId HAVING COUNT(*) >= 5);',
        'Confirmation Rate': 'SELECT s.user_id, ROUND(AVG(CASE WHEN c.action = "confirmed" THEN 1 ELSE 0 END), 2) AS confirmation_rate FROM Signups s LEFT JOIN Confirmations c ON s.user_id = c.user_id GROUP BY s.user_id;',
        'Not Boring Movies': 'SELECT * FROM Cinema WHERE id % 2 != 0 AND description != "boring" ORDER BY rating DESC;',
        'Average Selling Price': 'SELECT p.product_id, IFNULL(ROUND(SUM(u.units * p.price) / SUM(u.units), 2), 0) AS average_price FROM Prices p LEFT JOIN UnitsSold u ON p.product_id = u.product_id AND u.purchase_date BETWEEN p.start_date AND p.end_date GROUP BY p.product_id;',
        'Project Employees I': 'SELECT p.project_id, ROUND(AVG(e.experience_years), 2) AS average_years FROM Project p JOIN Employee e ON p.employee_id = e.employee_id GROUP BY p.project_id;',
        'Percentage of Users Attended a Contest': 'SELECT contest_id, ROUND(COUNT(user_id) * 100.0 / (SELECT COUNT(*) FROM Users), 2) AS percentage FROM Register GROUP BY contest_id ORDER BY percentage DESC, contest_id ASC;',
        'Queries Quality and Percentage': 'SELECT query_name, ROUND(AVG(rating / position), 2) AS quality, ROUND(SUM(CASE WHEN rating < 3 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS poor_query_percentage FROM Queries GROUP BY query_name;',
        'Monthly Transactions I': 'SELECT DATE_FORMAT(trans_date, "%Y-%m") AS month, country, COUNT(*) AS trans_count, SUM(CASE WHEN state = "approved" THEN 1 ELSE 0 END) AS approved_count, SUM(amount) AS trans_total_amount, SUM(CASE WHEN state = "approved" THEN amount ELSE 0 END) AS approved_total_amount FROM Transactions GROUP BY month, country;',
        'Immediate Food Delivery II': 'SELECT ROUND(SUM(CASE WHEN order_date = customer_pref_delivery_date THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT customer_id), 2) AS immediate_percentage FROM Delivery WHERE (customer_id, order_date) IN (SELECT customer_id, MIN(order_date) FROM Delivery GROUP BY customer_id);',
        'Game Play Analysis IV': 'SELECT ROUND(COUNT(DISTINCT player_id) / (SELECT COUNT(DISTINCT player_id) FROM Activity), 2) AS fraction FROM Activity WHERE (player_id, event_date) IN (SELECT player_id, DATE(MIN(event_date), "+1 day") FROM Activity GROUP BY player_id);',
        'Number of Unique Subjects Taught by Each Teacher': 'SELECT teacher_id, COUNT(DISTINCT subject_id) AS cnt FROM Teacher GROUP BY teacher_id;',
        'User Activity for the Past 30 Days I': 'SELECT activity_date AS day, COUNT(DISTINCT user_id) AS active_users FROM Activity WHERE activity_date BETWEEN "2019-06-28" AND "2019-07-27" GROUP BY activity_date;',
        'Product Sales Analysis III': 'SELECT product_id, year AS first_year, quantity, price FROM Sales WHERE (product_id, year) IN (SELECT product_id, MIN(year) FROM Sales GROUP BY product_id);',
        'Classes With at Least 5 Students': 'SELECT class FROM Courses GROUP BY class HAVING COUNT(student) >= 5;',
        'Find Followers Count': 'SELECT user_id, COUNT(follower_id) AS followers_count FROM Followers GROUP BY user_id ORDER BY user_id;',
        'Biggest Single Number': 'SELECT MAX(num) AS num FROM (SELECT num FROM MyNumbers GROUP BY num HAVING COUNT(num) = 1);',
        'Customers Who Bought All Products': 'SELECT customer_id FROM Customer GROUP BY customer_id HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);',
        'The Number of Employees Which Report to Each Employee': 'SELECT e1.employee_id, e1.name, COUNT(e2.employee_id) AS reports_count, ROUND(AVG(e2.age)) AS average_age FROM Employees e1 JOIN Employees e2 ON e1.employee_id = e2.reports_to GROUP BY e1.employee_id ORDER BY e1.employee_id;',
        'Primary Department for Each Employee': 'SELECT employee_id, department_id FROM Employee WHERE primary_flag = "Y" OR employee_id IN (SELECT employee_id FROM Employee GROUP BY employee_id HAVING COUNT(department_id) = 1);',
        'Triangle Judgement': 'SELECT x, y, z, CASE WHEN x+y > z AND x+z > y AND y+z > x THEN "Yes" ELSE "No" END AS triangle FROM Triangle;',
        'Consecutive Numbers': 'SELECT DISTINCT l1.num AS ConsecutiveNums FROM Logs l1, Logs l2, Logs l3 WHERE l1.id = l2.id - 1 AND l2.id = l3.id - 1 AND l1.num = l2.num AND l2.num = l3.num;',
        'Product Price at a Given Date': 'SELECT p1.product_id, IFNULL(p2.new_price, 10) AS price FROM (SELECT DISTINCT product_id FROM Products) p1 LEFT JOIN (SELECT product_id, new_price FROM Products WHERE (product_id, change_date) IN (SELECT product_id, MAX(change_date) FROM Products WHERE change_date <= "2019-08-14" GROUP BY product_id)) p2 ON p1.product_id = p2.product_id;',
        'Last Person to Fit in the Bus': 'SELECT person_name FROM (SELECT person_name, weight, turn, SUM(weight) OVER(ORDER BY turn) AS cumulative_weight FROM Queue) WHERE cumulative_weight <= 1000 ORDER BY turn DESC LIMIT 1;',
        'Count Salary Categories': 'SELECT "Low Salary" AS category, SUM(CASE WHEN income < 20000 THEN 1 ELSE 0 END) AS accounts_count FROM Accounts UNION SELECT "Average Salary" AS category, SUM(CASE WHEN income BETWEEN 20000 AND 50000 THEN 1 ELSE 0 END) AS accounts_count FROM Accounts UNION SELECT "High Salary" AS category, SUM(CASE WHEN income > 50000 THEN 1 ELSE 0 END) AS accounts_count FROM Accounts;',
        'Employees Whose Manager Left the Company': 'SELECT employee_id FROM Employees WHERE salary < 30000 AND manager_id NOT IN (SELECT employee_id FROM Employees) ORDER BY employee_id;',
        'Exchange Seats': 'SELECT (CASE WHEN id % 2 != 0 AND id = (SELECT COUNT(*) FROM Seat) THEN id WHEN id % 2 != 0 THEN id + 1 ELSE id - 1 END) AS id, student FROM Seat ORDER BY id;',
        'Movie Rating': 'SELECT name AS results FROM (SELECT u.name, COUNT(*) AS movie_count FROM MovieRating r JOIN Users u ON r.user_id = u.user_id GROUP BY u.user_id ORDER BY movie_count DESC, u.name ASC LIMIT 1) UNION ALL SELECT title AS results FROM (SELECT m.title, AVG(r.rating) AS avg_rating FROM MovieRating r JOIN Movies m ON r.movie_id = m.movie_id WHERE r.created_at BETWEEN "2020-02-01" AND "2020-02-29" GROUP BY m.movie_id ORDER BY avg_rating DESC, m.title ASC LIMIT 1);',
        'Restaurant Growth': 'SELECT t1.visited_on, SUM(t2.amount) AS amount, ROUND(SUM(t2.amount) / 7, 2) AS average_amount FROM (SELECT visited_on, SUM(amount) AS amount FROM Customer GROUP BY visited_on) t1 JOIN (SELECT visited_on, SUM(amount) AS amount FROM Customer GROUP BY visited_on) t2 ON DATEDIFF(t1.visited_on, t2.visited_on) BETWEEN 0 AND 6 GROUP BY t1.visited_on HAVING COUNT(*) = 7;',
        'Friend Requests II: Who Has the Most Friends': 'SELECT id, COUNT(*) AS num FROM (SELECT requester_id AS id FROM RequestAccepted UNION ALL SELECT accepter_id AS id FROM RequestAccepted) GROUP BY id ORDER BY num DESC LIMIT 1;',
        'Investments in 2016': 'SELECT ROUND(SUM(tiv_2016), 2) AS tiv_2016 FROM Insurance WHERE tiv_2015 IN (SELECT tiv_2015 FROM Insurance GROUP BY tiv_2015 HAVING COUNT(*) > 1) AND (lat, lon) IN (SELECT lat, lon FROM Insurance GROUP BY lat, lon HAVING COUNT(*) = 1);',
        'Department Top Three Salaries': 'SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM Employee e JOIN Department d ON e.departmentId = d.id WHERE 3 > (SELECT COUNT(DISTINCT e2.salary) FROM Employee e2 WHERE e2.salary > e.salary AND e2.departmentId = e.departmentId);',
        'Fix Names in a Table': 'SELECT user_id, CONCAT(UPPER(SUBSTR(name, 1, 1)), LOWER(SUBSTR(name, 2))) AS name FROM Users ORDER BY user_id;',
        'Patients With a Condition': 'SELECT * FROM Patients WHERE conditions LIKE "DIAB1%" OR conditions LIKE "% DIAB1%";',
        'Delete Duplicate Emails': 'DELETE p1 FROM Person p1, Person p2 WHERE p1.email = p2.email AND p1.id > p2.id;',
        'Second Highest Salary': 'SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
        'Group Sold Products By The Date': 'SELECT sell_date, COUNT(DISTINCT product) AS num_sold, GROUP_CONCAT(DISTINCT product ORDER BY product) AS products FROM Activities GROUP BY sell_date ORDER BY sell_date;',
        'List the Products Ordered in a Period': 'SELECT p.product_name, SUM(o.unit) AS unit FROM Products p JOIN Orders o ON p.product_id = o.product_id WHERE o.order_date BETWEEN "2020-02-01" AND "2020-02-29" GROUP BY p.product_id HAVING SUM(o.unit) >= 100;',
        'Find Users With Valid E-Mails': 'SELECT * FROM Users WHERE mail REGEXP "^[a-zA-Z][a-zA-Z0-9_.-]*@leetcode[.]com$";'
    }

    for title, solution in editorials.items():
        editorial_content = f"""
<h3>SQL Solution</h3>
<p>Here is the SQL query to solve this problem:</p>
<pre><code class="language-sql">
{solution}
</code></pre>
"""
        updated = Problem.objects.filter(title=title, problem_type=ProblemType.sql).update(editorial=editorial_content)
        if updated:
            print(f"Updated editorial for: {title}")
        else:
            print(f"Could not find problem: {title}")

if __name__ == '__main__':
    run()
