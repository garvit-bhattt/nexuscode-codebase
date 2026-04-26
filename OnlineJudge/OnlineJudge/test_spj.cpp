
#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>

using namespace std;

string readFile(string path) {
    ifstream f(path);
    if (!f.is_open()) return "";
    stringstream ss;
    ss << f.rdbuf();
    string s = ss.str();
    s.erase(0, s.find_first_not_of(" \n\r\t"));
    s.erase(s.find_last_not_of(" \n\r\t") + 1);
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
            }
            depth--;
        } else if (c == ',' && depth == 2) {
            if (!numStr.empty()) { current.push_back(stoi(numStr)); numStr.clear(); }
        } else if (isdigit(c) || c == '-') numStr += c;
    }
    sort(res.begin(), res.end());
    return res;
}

int main(int argc, char *argv[]) {
    if (argc < 3) return 1;
    string user_out = readFile(argv[2]);
    string in_path = argv[1];
    string ans_path = in_path.substr(0, in_path.find_last_of('.')) + ".out";
    string ans_out = readFile(ans_path);
    if (user_out == ans_out) return 0;
    auto user_m = parseAsMatrix(user_out);
    auto ans_m = parseAsMatrix(ans_out);
    if (user_m.size() > 0 && user_m == ans_m) return 0;
    return 1;
}
