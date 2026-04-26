import os
import subprocess

test_case_dir = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/data/test_case/f015457cbf371741d2b0ff2302fc89e4"
solution_path = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/problem_208021_fix.py"

def run_test(in_file):
    with open(in_file, 'r') as f:
        input_data = f.read().strip()
    
    process = subprocess.Popen(['python3', solution_path], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    stdout, stderr = process.communicate(input=input_data)
    
    return stdout.strip()

def main():
    passed = 0
    total = 0
    for i in range(1, 11):
        in_file = os.path.join(test_case_dir, f"{i}.in")
        out_file = os.path.join(test_case_dir, f"{i}.out")
        
        if not os.path.exists(in_file) or not os.path.exists(out_file):
            continue
            
        total += 1
        expected = ""
        with open(out_file, 'r') as f:
            expected = f.read().strip()
            
        actual = run_test(in_file)
        
        if actual == expected:
            print(f"Test Case {i}: PASSED")
            passed += 1
        else:
            print(f"Test Case {i}: FAILED")
            print(f"  Expected: {expected}")
            print(f"  Actual:   {actual}")
            
    print(f"\nSummary: {passed}/{total} tests passed.")

if __name__ == "__main__":
    main()
