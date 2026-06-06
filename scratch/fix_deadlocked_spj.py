import os
import json

TARGET_PROBLEMS = {
    "84eb38f7c08b983a6c3c8063d4fbf978": "A2Z-155",
    "c34609a37c78d57997acce81a3fa6191": "A2Z-225",
    "d8a5f8f3352dc878976940fe8c3b13d4": "A2Z-295"
}

SPJ_CODE = """
#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>
#include <cctype>

using namespace std;

string readFile(string path) {
    ifstream f(path);
    if (!f.is_open()) return "";
    stringstream ss;
    ss << f.rdbuf();
    string s = ss.str();
    s.erase(0, s.find_first_not_of(" \\n\\r\\t"));
    s.erase(s.find_last_not_of(" \\n\\r\\t") + 1);
    return s;
}

vector<vector<int>> parseAsMatrix(string s) {
    vector<vector<int>> res;
    vector<int> current;
    string numStr;
    int depth = 0;
    if (s.find("[[") == string::npos) {
        for (char c : s) {
            if (isdigit(c) || c == '-') numStr += c;
            else if (c == ',' || c == ']') {
                if (!numStr.empty()) { current.push_back(stoi(numStr)); numStr.clear(); }
            }
        }
        if (!current.empty()) { sort(current.begin(), current.end()); res.push_back(current); }
        return res;
    }
    for (char c : s) {
        if (c == '[') depth++;
        else if (c == ']') {
            if (depth == 2) {
                if (!numStr.empty()) { current.push_back(stoi(numStr)); numStr.clear(); }
                sort(current.begin(), current.end());
                res.push_back(current);
                current.clear();
            }
            depth--;
        } else if (c == ',' && depth == 2) {
            if (!numStr.empty()) { current.push_back(stoi(numStr)); numStr.clear(); }
        } else if (isdigit(c) || c == '-') numStr += c;
    }
    sort(res.begin(), res.end());
    return res;
}

string trim(string s) {
    size_t first = s.find_first_not_of(" \\n\\r\\t");
    if (string::npos == first) return "";
    size_t last = s.find_last_not_of(" \\n\\r\\t");
    return s.substr(first, (last - first + 1));
}

int main(int argc, char *argv[]) {
    if (argc < 3) return 1;
    string user_out = trim(readFile(argv[2]));
    string in_path = argv[1];
    string ans_path = in_path.substr(0, in_path.find_last_of('.')) + ".out";
    string ans_out = trim(readFile(ans_path));
    if (user_out == ans_out) return 0;
    
    // Case-insensitive check for bools
    string u_low = user_out; for(char &c : u_low) c = tolower(c);
    string a_low = ans_out; for(char &c : a_low) c = tolower(c);
    if (u_low == a_low) return 0;

    // Floating point comparison
    try {
        double u_val = stod(user_out);
        double a_val = stod(ans_out);
        if (abs(u_val - a_val) < 1e-6) return 0;
    } catch(...) {}

    // Whitespace normalized string comparison
    auto normalize = [](string s) {
        string res;
        for (char c : s) if (!isspace(c)) res += c;
        return res;
    };
    if (normalize(user_out) == normalize(ans_out)) return 0;

    auto user_m = parseAsMatrix(user_out);
    auto ans_m = parseAsMatrix(ans_out);
    if (user_m.size() > 0 && user_m == ans_m) return 0;
    return 1;
}
"""

def main():
    base_dir = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/data/test_case"
    
    for case_id, prob_id in TARGET_PROBLEMS.items():
        prob_dir = os.path.join(base_dir, case_id)
        if not os.path.exists(prob_dir):
            print(f"Directory not found for {prob_id} ({case_id})")
            continue
            
        info_path = os.path.join(prob_dir, "info")
        if os.path.exists(info_path):
            with open(info_path, "r", encoding="utf-8") as f:
                info = json.load(f)
            
            info["spj"] = True
            with open(info_path, "w", encoding="utf-8") as f:
                json.dump(info, f)
            print(f"Updated info file for {prob_id}")
            
        spj_path = os.path.join(prob_dir, "spj.c")
        with open(spj_path, "w", encoding="utf-8") as f:
            f.write(SPJ_CODE.strip())
        print(f"Written spj.c for {prob_id}")

if __name__ == "__main__":
    main()
