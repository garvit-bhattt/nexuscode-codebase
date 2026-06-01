
import os
import subprocess

spj_code = r"""
#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>
#include <cctype>

using namespace std;

void _trim(string &s) {
    size_t first = s.find_first_not_of(" \n\r\t");
    if (string::npos == first) { s.clear(); return; }
    size_t last = s.find_last_not_of(" \n\r\t");
    s = s.substr(first, (last - first + 1));
}

string readFile(string path) {
    ifstream f(path, ios::binary);
    if (!f.is_open()) return "";
    stringstream ss;
    ss << f.rdbuf();
    string s = ss.str();
    if (s.size() >= 3 && (unsigned char)s[0] == 0xEF && (unsigned char)s[1] == 0xBB && (unsigned char)s[2] == 0xBF)
        s = s.substr(3);
    _trim(s);
    return s;
}

vector<vector<int>> parseAsMatrix(string s) {
    vector<vector<int>> res;
    vector<int> current;
    string numStr;
    int depth = 0;
    for (char c : s) {
        if (c == '[') {
            depth++;
            if (depth == 2) current.clear();
        } else if (c == ']') {
            if (depth == 2) {
                if (!numStr.empty()) { try { current.push_back(stoi(numStr)); } catch(...) {} numStr.clear(); }
                res.push_back(current);
            }
            depth--;
        } else if (c == ',' || isspace(c)) {
            if (depth == 2 && !numStr.empty()) { try { current.push_back(stoi(numStr)); } catch(...) {} numStr.clear(); }
        } else if (isdigit(c) || c == '-') numStr += c;
    }
    sort(res.begin(), res.end());
    return res;
}

int main(int argc, char *argv[]) {
    if (argc < 3) {
        cout << "Usage: spj IN ANS USER" << endl;
        return 1;
    }
    string user_out = readFile(argv[3]);
    string ans_out = readFile(argv[2]);
    
    cout << "User trimmed: [" << user_out << "]" << endl;
    cout << "Ans trimmed: [" << ans_out << "]" << endl;

    if (user_out == ans_out) {
        cout << "Match: EXACT" << endl;
        return 0;
    }
    
    auto normalize = [](string s) {
        string res;
        for (char c : s) {
            if (isspace(c) || c == ',' || c == '[' || c == ']' || c == '\"' || c == '\'') continue;
            res += c;
        }
        return res;
    };
    
    cout << "User normalized: [" << normalize(user_out) << "]" << endl;
    cout << "Ans normalized: [" << normalize(ans_out) << "]" << endl;

    if (!normalize(user_out).empty() && normalize(user_out) == normalize(ans_out)) {
        cout << "Match: NORMALIZED" << endl;
        return 0;
    }

    auto user_m = parseAsMatrix(user_out);
    auto ans_m = parseAsMatrix(ans_out);
    
    cout << "User matrix size: " << user_m.size() << endl;
    cout << "Ans matrix size: " << ans_m.size() << endl;

    if (user_m.size() > 0 && user_m == ans_m) {
        cout << "Match: MATRIX" << endl;
        return 0;
    }
    cout << "Match: NONE" << endl;
    return 1;
}
"""

with open("spj_debug.cpp", "w") as f:
    f.write(spj_code)

# Compile
subprocess.run(["g++", "-o", "spj_debug", "spj_debug.cpp"])

# Test cases for LC-47
test_dir = "/app/data/test_case/leetcode_47_test_cases"
for i in range(1, 4):
    in_file = f"{test_dir}/{i}.in"
    ans_file = f"{test_dir}/{i}.out"
    if not os.path.exists(ans_file): continue
    
    # Mock user output
    if i == 1:
        user_output = "[[1,1,2],[1,2,1],[2,1,1]]"
    elif i == 2:
        user_output = "[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]"
    else:
        user_output = "[]"
        
    with open("user_out.tmp", "w") as f:
        f.write(user_output)
    
    print(f"--- Testing Case {i} ---")
    proc = subprocess.run(["./spj_debug", in_file, ans_file, "user_out.tmp"], capture_output=True, text=True)
    print(proc.stdout)
    print(f"Exit code: {proc.returncode}")
