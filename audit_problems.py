import os
import json
import subprocess
import csv

def get_db_problems():
    # Use CSV output for robust parsing
    cmd = ["docker", "exec", "-i", "oj-postgres", "psql", "-U", "onlinejudge", "-d", "onlinejudge", "-c", 
           "COPY (SELECT id, _id, title, test_case_id, length(template::text), length(spj_code), length(judge_suite::text) FROM problem) TO STDOUT WITH CSV;"]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        reader = csv.reader(result.stdout.splitlines())
        
        problems = []
        for row in reader:
            if not row: continue
            problems.append({
                'id': row[0],
                '_id': row[1],
                'title': row[2],
                'test_case_id': row[3],
                'has_template': int(row[4]) > 5 if row[4] else False,
                'has_spj': int(row[5]) > 5 if row[5] else False,
                'has_suite': int(row[6]) > 5 if row[6] else False
            })
        return problems
    except Exception as e:
        print(f"Error fetching problems from DB: {e}")
        return []

def audit_problems(problems, base_test_case_dir):
    audit_results = []
    
    for p in problems:
        test_path = os.path.join(base_test_case_dir, p['test_case_id'])
        
        status = {
            'id': p['id'],
            '_id': p['_id'],
            'title': p['title'],
            'db_test_case_id': p['test_case_id'],
            'test_dir_exists': os.path.exists(test_path),
            'has_info_file': False,
            'test_files_count': 0,
            'has_template': p['has_template'],
            'has_logic': p['has_spj'] or p['has_suite']
        }
        
        if status['test_dir_exists']:
            status['has_info_file'] = os.path.exists(os.path.join(test_path, 'info'))
            status['test_files_count'] = len([f for f in os.listdir(test_path) if f.endswith('.in') or f.endswith('.out')])
            
        audit_results.append(status)
        
    return audit_results

if __name__ == "__main__":
    BASE_DIR = './data/backend/test_case'
    print("Fetching problems from database...")
    problems = get_db_problems()
    print(f"Found {len(problems)} problems in DB.")
    
    print("\nAuditing filesystem...")
    results = audit_problems(problems, BASE_DIR)
    
    # Analyze results
    total = len(results)
    missing_dir = [r for r in results if not r['test_dir_exists']]
    missing_info = [r for r in results if r['test_dir_exists'] and not r['has_info_file']]
    missing_template = [r for r in results if not r['has_template']]
    missing_logic = [r for r in results if not r['has_logic']]
    
    print("\n--- AUDIT SUMMARY ---")
    print(f"Total Problems in DB: {total}")
    print(f"Problems with Valid Test Case Directory: {total - len(missing_dir)}")
    print(f"Problems with Missing Directory: {len(missing_dir)}")
    print(f"Problems with Missing 'info' file: {len(missing_info)}")
    print(f"Problems with Missing Template: {len(missing_template)}")
    print(f"Problems with Missing SPJ/Wrapper: {len(missing_logic)}")
    
    # Save full report
    with open('audit_report.json', 'w') as f:
        json.dump(results, f, indent=2)
    print("\nFull audit report saved to audit_report.json")
