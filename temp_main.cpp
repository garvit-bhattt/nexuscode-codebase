Django VERSION (5, 1, 3, 'final', 0)
//PREPEND BEGIN
#include <iostream>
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
#include <iomanip>
#include <cmath>
#include <cstring>
#include <numeric>
#include <list>
#include <deque>
using namespace std;

namespace ranges = std::ranges;

template <class F> struct y_combinator {
    F f;
    template <class... Args> decltype(auto) operator()(Args &&...args) const {
        return f(*this, std::forward<Args>(args)...);
    }
};
template <class F> y_combinator<std::decay_t<F>> make_y_combinator(F &&f) {
    return {std::forward<F>(f)};
}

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
    string content = nodes_str.substr(1, nodes_str.length() - 2);
    for (char &c : content) if (c == ',') c = ' ';
    stringstream ss(content);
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
    ss >> val;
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
string _serializeArray(const vector<T>& v);

template<typename T>
string _serializeValue(const T& val) {
    if constexpr (is_same_v<T, string>) return val;
    else if constexpr (is_same_v<T, int>) return to_string(val);
    else if constexpr (is_same_v<T, long>) return to_string(val);
    else if constexpr (is_same_v<T, long long>) return to_string(val);
    else if constexpr (is_same_v<T, bool>) return val ? "true" : "false";
    else if constexpr (is_same_v<T, char>) return string(1, val);
    else return "unsupported_type";
}

template<>
string _serializeValue<double>(const double& val) {
    if (val == (long long)val) return to_string((long long)val);
    stringstream ss;
    ss << fixed << setprecision(6) << val;
    string s = ss.str();
    s.erase(s.find_last_not_of('0') + 1, string::npos);
    if(s.back() == '.') s.pop_back();
    return s;
}

template<typename T>
string _serializeValue(const vector<T>& v) {
    return _serializeArray(v);
}

template<typename T>
string _serializeArray(const vector<T>& v) {
    string res = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if constexpr (is_same_v<T, string> || is_same_v<T, char>) res += "\"" + _serializeValue(v[i]) + "\"";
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

//PREPEND END


class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        
    }
};

/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        if (!list1) return list2;
        if (!list2) return list1;
        if (list1->val <= list2->val) {
            list1->next = mergeTwoLists(list1->next, list2);
            return list1;
        } else {
            list2->next = mergeTwoLists(list1, list2->next);
            return list2;
        }
    }
};

//APPEND BEGIN
int main() {
    string line;
    while (getline(cin, line)) {
        if (line.empty()) continue;
        size_t search_pos = 0;
        
        // Parse list1
        ListNode* list1;
        size_t list1_start = line.find("list1", search_pos);
        if (list1_start == string::npos) list1_start = search_pos;
        size_t list1_v_start = line.find("[", list1_start);
        if (list1_v_start != string::npos && list1_v_start >= search_pos) {
            // Find balanced bracket for the entire node/array
            int depth = 0;
            size_t list1_v_end = string::npos;
            for (size_t i = list1_v_start; i < line.length(); ++i) {
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {
                    depth--;
                    if (depth == 0) { list1_v_end = i; break; }
                }
            }
            if (list1_v_end != string::npos) {
                string content = line.substr(list1_v_start, list1_v_end - list1_v_start + 1);
                list1 = _parseValue<ListNode*>(content);
                search_pos = list1_v_end + 1;
            }
        }
 
        // Parse list2
        ListNode* list2;
        size_t list2_start = line.find("list2", search_pos);
        if (list2_start == string::npos) list2_start = search_pos;
        size_t list2_v_start = line.find("[", list2_start);
        if (list2_v_start != string::npos && list2_v_start >= search_pos) {
            // Find balanced bracket for the entire node/array
            int depth = 0;
            size_t list2_v_end = string::npos;
            for (size_t i = list2_v_start; i < line.length(); ++i) {
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {
                    depth--;
                    if (depth == 0) { list2_v_end = i; break; }
                }
            }
            if (list2_v_end != string::npos) {
                string content = line.substr(list2_v_start, list2_v_end - list2_v_start + 1);
                list2 = _parseValue<ListNode*>(content);
                search_pos = list2_v_end + 1;
            }
        }

        
        Solution sol;
        auto result = sol.mergeTwoLists(list1, list2);
        cout << _serializeListNode(result) << endl;
    }
    return 0;
}
//APPEND END
