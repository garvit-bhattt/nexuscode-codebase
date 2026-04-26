Django VERSION (5, 1, 3, 'final', 0)
//PREPEND BEGIN
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
#include <map>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <numeric>
#include <iomanip>
#include <cmath>
#include <cstring>
#include <list>
#include <climits>
#include <functional>
#include <type_traits>
#include <ranges>
#include <concepts>

using namespace std;

#if __cplusplus >= 202002L
namespace ranges = std::ranges;
#else
namespace ranges {
    template<typename T> void sort(T& c) { std::sort(c.begin(), c.end()); }
    template<typename T, typename P> void sort(T& c, P p) { std::sort(c.begin(), c.end(), p); }
    template<typename T> void reverse(T& c) { std::reverse(c.begin(), c.end()); }
    template<typename T, typename V> auto find(T& c, const V& v) { return std::find(c.begin(), c.end(), v); }
}
#endif

template<typename T>
void _sortNested(vector<vector<T>>& m) {
    for (auto& v : m) std::sort(v.begin(), v.end());
    std::sort(m.begin(), m.end());
}

#ifndef HELPERS_VLA_DEFINED
#define HELPERS_VLA_DEFINED
template<typename T> void _vla_fill(vector<T>& v, int val) { fill(v.begin(), v.end(), val); }
template<typename T> void _vla_fill(vector<vector<T>>& v, int val) { for (auto& r : v) fill(r.begin(), r.end(), val); }
#endif

#ifndef Y_COMBINATOR_DEFINED
#define Y_COMBINATOR_DEFINED
template <class F> struct y_combinator {
    F f;
    template <class... Args> decltype(auto) operator()(Args &&...args) const {
        return f(*this, std::forward<Args>(args)...);
    }
    template <class... Args> decltype(auto) operator()(Args &&...args) {
        return f(*this, std::forward<Args>(args)...);
    }
};
template <class F> y_combinator<std::decay_t<F>> make_y_combinator(F &&f) {
    return {std::forward<F>(f)};
}
#endif

#ifndef LISTNODE_DEFINED
#define LISTNODE_DEFINED
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};
#endif

#ifndef TREENODE_DEFINED
#define TREENODE_DEFINED
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};
#endif

#ifndef HELPERS_DEFINED
#define HELPERS_DEFINED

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
vector<T> _parseAsArray(string s) {
    s.erase(0, s.find_first_not_of(" \t\n\r"));
    s.erase(s.find_last_not_of(" \t\n\r") + 1);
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
vector<vector<T>> _parseAsMatrix(string s) {
    s.erase(0, s.find_first_not_of(" \t\n\r"));
    s.erase(s.find_last_not_of(" \t\n\r") + 1);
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
    for (int i = 0; i < (int)vals.size(); ++i) {
        res += vals[i];
        if (i < (int)vals.size() - 1) res += ",";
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
#endif

//PREPEND END

//TEMPLATE BEGIN
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        
    }
};
//TEMPLATE END

//APPEND BEGIN
int main() {
    stringstream ss;
    ss << cin.rdbuf();
    string line = ss.str();
    if (line.empty()) return 0;
    
    size_t search_pos = 0;
    while (search_pos < line.length()) {
        
        // Parse nums
        vector<int> nums;
        size_t nums_start = line.find("nums", search_pos);
        if (nums_start == string::npos) nums_start = search_pos; 
        size_t nums_v_start = line.find("[", nums_start);
        if (nums_v_start != string::npos && nums_v_start >= search_pos) {
            // Balanced bracket parsing
            int depth = 0;
            size_t nums_v_end = string::npos;
            for (size_t i = nums_v_start; i < line.length(); ++i) {
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {
                    depth--;
                    if (depth == 0) { nums_v_end = i; break; }
                }
            }
            if (nums_v_end != string::npos) {
                string content = line.substr(nums_v_start, nums_v_end - nums_v_start + 1);
                nums = _parseAsArray<int>(content);
                search_pos = nums_v_end + 1;
            }
        }
 
        // Parse target
        int target = 0;
        size_t target_pos = line.find("target", search_pos);
        if (target_pos != string::npos) {
            size_t target_eq = line.find("=", target_pos);
            if (target_eq != string::npos) {
                stringstream ss(line.substr(target_eq + 1));
                ss >> target;
                search_pos = target_eq + 1;
            }
        } else {
            // Fallback: try next '=' or raw value
            size_t next_eq = line.find("=", search_pos);
            if (next_eq != string::npos) {
                stringstream ss(line.substr(next_eq + 1));
                ss >> target;
                search_pos = next_eq + 1;
            } else {
                while (search_pos < line.length() && !isdigit(line[search_pos]) && line[search_pos] != '-' && line[search_pos] != '.') search_pos++;
                stringstream ss(line.substr(search_pos));
                if (ss >> target) {
                    string tmp; stringstream ss2(line.substr(search_pos)); ss2 >> tmp;
                    search_pos += tmp.length();
                }
            }
        }

        
        Solution sol;
        auto result = sol.twoSum(nums, target);
        
        cout << _serializeArray(result) << endl;
        
        while (search_pos < line.length() && isspace(line[search_pos])) search_pos++;
    }
    return 0;
}
//APPEND END
