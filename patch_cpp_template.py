import re
import os

path = '/app/problem/management/commands/import_leetcode.py'
with open(path, 'r') as f:
    text = f.read()

new_prepend = r'''                cpp_prepend_base = """#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <map>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <sstream>
#include <climits>
#include <functional>
#include <cstring>
#include <numeric>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};

ListNode* _buildList(const string& nodes_str) {
    if (nodes_str.empty() || nodes_str == "[]") return nullptr;
    string content = nodes_str.substr(1, nodes_str.length() - 2);
    for (char &c : content) if (c == ',') c = ' ';
    stringstream ss(content);
    int n;
    ListNode dummy; ListNode* curr = &dummy;
    while (ss >> n) {
        curr->next = new ListNode(n);
        curr = curr->next;
    }
    return dummy.next;
}

TreeNode* _buildTree(const string& nodes_str) {
    if (nodes_str.empty() || nodes_str == "[]") return nullptr;
    string core = nodes_str;
    if (core.front() == '[' && core.back() == ']') core = core.substr(1, core.length() - 2);
    for (char &c : core) if (c == ',') c = ' ';
    stringstream ss(core);
    string token;
    vector<string> nodes;
    while (ss >> token) nodes.push_back(token);
    if (nodes.empty() || nodes[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(stoi(nodes[0]));
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while (!q.empty() && i < nodes.size()) {
        TreeNode* curr = q.front(); q.pop();
        if (i < nodes.size() && nodes[i] != "null") {
            curr->left = new TreeNode(stoi(nodes[i]));
            q.push(curr->left);
        }
        i++;
        if (i < nodes.size() && nodes[i] != "null") {
            curr->right = new TreeNode(stoi(nodes[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

template<typename T>
T _parseValue(string s) {
    if (s.length() >= 2 && s.front() == '"' && s.back() == '"') s = s.substr(1, s.length() - 2);
    else if (s.length() >= 2 && s.front() == '\'' && s.back() == '\'') s = s.substr(1, s.length() - 2);
    stringstream ss(s);
    T val;
    if (!(ss >> val)) return T();
    return val;
}
template<>
string _parseValue<string>(string s) {
    if (s.length() >= 2 && s.front() == '"' && s.back() == '"') s = s.substr(1, s.length() - 2);
    else if (s.length() >= 2 && s.front() == '\'' && s.back() == '\'') s = s.substr(1, s.length() - 2);
    return s;
}
template<>
char _parseValue<char>(string s) {
    if (s.length() >= 2 && s.front() == '"' && s.back() == '"') s = s.substr(1, s.length() - 2);
    else if (s.length() >= 2 && s.front() == '\'' && s.back() == '\'') s = s.substr(1, s.length() - 2);
    if (s.empty()) return ' ';
    return s[0];
}

template<typename T>
vector<T> _parseAsArray(const string& s) {
    vector<T> res;
    if (s.empty() || s == "[]") return res;
    string core = s;
    if (core.front() == '[' && core.back() == ']') core = core.substr(1, core.length() - 2);
    if (core.empty()) return res;
    vector<string> tokens;
    string cur;
    int depth = 0;
    bool in_quote = false;
    for (char c : core) {
        if (c == '"') in_quote = !in_quote;
        if (c == '[' && !in_quote) depth++;
        if (c == ']' && !in_quote) depth--;
        if (c == ',' && !in_quote && depth == 0) {
            tokens.push_back(cur);
            cur = "";
        } else cur += c;
    }
    if (!cur.empty()) tokens.push_back(cur);
    for (const string& tok : tokens) {
        string t = tok;
        int l = 0, r = t.length() - 1;
        while(l <= r && isspace(t[l])) l++;
        while(r >= l && isspace(t[r])) r--;
        if (l <= r) res.push_back(_parseValue<T>(t.substr(l, r - l + 1)));
    }
    return res;
}

template<typename T>
vector<vector<T>> _parseAsMatrix(const string& s) {
    vector<vector<T>> res;
    if (s.empty() || s == "[]") return res;
    string core = s;
    if (core.front() == '[' && core.back() == ']') core = core.substr(1, core.length() - 2);
    if (core.empty()) return res;
    vector<string> rows;
    string cur;
    int depth = 0;
    bool in_quote = false;
    for (char c : core) {
        if (c == '"') in_quote = !in_quote;
        if (c == '[' && !in_quote) depth++;
        if (c == ']' && !in_quote) depth--;
        if (c == ',' && !in_quote && depth == 0) {
            if (!cur.empty()) rows.push_back(cur);
            cur = "";
        } else cur += c;
    }
    if (!cur.empty()) rows.push_back(cur);
    for (const string& r : rows) res.push_back(_parseAsArray<T>(r));
    return res;
}

template<>
ListNode* _parseValue<ListNode*>(string s) { return _buildList(s); }
template<>
TreeNode* _parseValue<TreeNode*>(string s) { return _buildTree(s); }

string _serializeValue(const string& s) { return "\\\"" + s + "\\\""; }
string _serializeValue(int val) { return to_string(val); }
string _serializeValue(long long val) { return to_string(val); }
string _serializeValue(double val) { return to_string(val); }

string _serializeListNode(ListNode* head) {
    string res = "[";
    ListNode* curr = head;
    while (curr) {
        res += to_string(curr->val);
        if (curr->next) res += ",";
        curr = curr->next;
    }
    res += "]";
    return res;
}

string _serializeTreeNode(TreeNode* root) {
    if (!root) return "[]";
    string res = "[";
    queue<TreeNode*> q; q.push(root);
    vector<string> vals;
    while (!q.empty()) {
        TreeNode* curr = q.front(); q.pop();
        if (curr) {
            vals.push_back(to_string(curr->val));
            q.push(curr->left); q.push(curr->right);
        } else vals.push_back("null");
    }
    while (!vals.empty() && vals.back() == "null") vals.pop_back();
    for (int i = 0; i < vals.size(); ++i) {
        res += vals[i];
        if (i < vals.size() - 1) res += ",";
    }
    res += "]";
    return res;
}

template<typename T>
string _serializeArray(const vector<T>& v) {
    string res = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        res += _serializeValue(v[i]);
        if (i < v.size() - 1) res += ",";
    }
    res += "]";
    return res;
}

template<typename T>
string _serializeNodeArray(const vector<T>& v) {
    string res = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if constexpr (is_same_v<T, ListNode*>) res += _serializeListNode(v[i]);
        else if constexpr (is_same_v<T, TreeNode*>) res += _serializeTreeNode(v[i]);
        else res += _serializeValue(v[i]);
        if (i < v.size() - 1) res += ",";
    }
    res += "]";
    return res;
}

template<typename T>
string _serializeMatrix(const vector<vector<T>>& m) {
    string res = "[";
    for (size_t i = 0; i < m.size(); ++i) {
        res += _serializeArray(m[i]);
        if (i < m.size() - 1) res += ",";
    }
    res += "]";
    return res;
}
"""'''

pattern = re.compile(r'cpp_prepend_base = \"\"\"(.*?)\"\"\"', re.DOTALL)
new_text = pattern.sub(new_prepend, text)

with open(path, 'w') as f:
    f.write(new_text)
