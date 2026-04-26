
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

vector<vector<long long>> parseAsMatrix(string s) {
    vector<vector<long long>> res;
    vector<long long> current;
    string numStr;
    int depth = 0;
    for (char c : s) {
        if (c == '[') {
            depth++;
            if (depth == 2) current.clear();
        } else if (c == ']') {
            if (depth == 2) {
                if (!numStr.empty()) { try { current.push_back(stoll(numStr)); } catch(...) {} numStr.clear(); }
                res.push_back(current);
            }
            depth--;
        } else if (c == ',' || isspace(c)) {
            if (depth == 2 && !numStr.empty()) { try { current.push_back(stoll(numStr)); } catch(...) {} numStr.clear(); }
        } else if (isdigit(c) || c == '-') numStr += c;
    }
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
    if (user_m.size() > 0) cout << "User first row first element: " << user_m[0][0] << endl;
    cout << "Ans matrix size: " << ans_m.size() << endl;
    if (ans_m.size() > 0) cout << "Ans first row first element: " << ans_m[0][0] << endl;

    if (user_m.size() > 0 && user_m.size() == ans_m.size()) {
        if (user_m == ans_m) {
            cout << "Match: MATRIX_EXACT" << endl;
            return 0;
        }
        sort(user_m.begin(), user_m.end());
        sort(ans_m.begin(), ans_m.end());
        if (user_m == ans_m) {
            cout << "Match: MATRIX_SORTED" << endl;
            return 0;
        }
    }
    cout << "Match: NONE" << endl;
    return 1;
}
