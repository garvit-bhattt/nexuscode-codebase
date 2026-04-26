import csv
from problem.models import Problem, ProblemType

def run():
    csv_file = '/app/top_50_sql.csv'
    with open(csv_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            title = row['Title']
            solution = row['Starter_Code']
            
            # Format editorial
            editorial_content = f"""
<h3>SQL Solution</h3>
<p>Here is the SQL query to solve this problem:</p>
<pre><code class="language-sql">
{solution}
</code></pre>
"""
            
            # Update problem
            updated = Problem.objects.filter(title=title, problem_type=ProblemType.sql).update(editorial=editorial_content)
            if updated:
                print(f"Updated editorial for: {title}")
            else:
                print(f"Could not find problem: {title}")

if __name__ == '__main__':
    run()
