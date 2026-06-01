import os
import re
import json
import hashlib
import requests
import html
from django.core.management.base import BaseCommand
from django.utils.timezone import now
from django.core.cache import cache
from problem.models import Problem, ProblemRuleType
from problem.utils import build_problem_template
from account.models import User, AdminType
from utils.constants import Difficulty
CPP_COMMON_BASE = r"""#include <iostream>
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

#ifndef NODE_DEFINED
#define NODE_DEFINED
struct Node {
    int val;
    Node* left;
    Node* right;
    Node* next;
    Node* random;
    vector<Node*> neighbors;
    Node() : val(0), left(nullptr), right(nullptr), next(nullptr), random(nullptr) {}
    Node(int _val) : val(_val), left(nullptr), right(nullptr), next(nullptr), random(nullptr) {}
    Node(int _val, vector<Node*> _neighbors) : val(_val), left(nullptr), right(nullptr), next(nullptr), random(nullptr), neighbors(_neighbors) {}
};
#endif

#ifndef INTERACTIVE_DEFINED
#define INTERACTIVE_DEFINED
inline int _global_pick = 0;
inline int _global_bad_version = 0;
inline vector<vector<int>> _global_graph;

inline bool isBadVersion(int version) { return version >= _global_bad_version; }
inline int guess(int n) { if (n == _global_pick) return 0; return n < _global_pick ? 1 : -1; }
inline bool knows(int a, int b) { if (a >= 0 && (size_t)a < _global_graph.size() && b >= 0 && (size_t)b < _global_graph[a].size()) return _global_graph[a][b]; return false; }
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

Node* _buildNodeList(string s) {
    if (s == "[]" || s == "" || s == "[[]]") return nullptr;
    vector<vector<int>> adj;
    if (s.find("[[") == 0) {
        string content = s.substr(1, s.length() - 2);
        size_t pos_idx = 0;
        while ((pos_idx = content.find("[", pos_idx)) != string::npos) {
            size_t end = content.find("]", pos_idx);
            string sub = content.substr(pos_idx + 1, end - pos_idx - 1);
            vector<int> neighbors;
            stringstream ss(sub);
            string val;
            while (getline(ss, val, ',')) {
                size_t first = val.find_first_not_of(" \t\n\r");
                size_t last = val.find_last_not_of(" \t\n\r");
                if (first != string::npos) neighbors.push_back(stoi(val.substr(first, last - first + 1)));
            }
            adj.push_back(neighbors);
            pos_idx = end + 1;
        }
    }
    if (adj.empty()) return nullptr;
    vector<Node*> nodes;
    for (int i = 0; i < (int)adj.size(); ++i) nodes.push_back(new Node(i + 1));
    for (int i = 0; i < (int)adj.size(); ++i) {
        for (int v : adj[i]) nodes[i]->neighbors.push_back(nodes[v - 1]);
    }
    return nodes.empty() ? nullptr : nodes[0];
}

Node* _buildNodeTree(string s) {
    if (s == "[]" || s == "" || s == "null") return nullptr;
    vector<string> parts;
    string content = s.substr(1, s.length() - 2);
    stringstream ss(content);
    string part;
    while (getline(ss, part, ',')) {
        size_t first = part.find_first_not_of(" \t\n\r");
        size_t last = part.find_last_not_of(" \t\n\r");
        if (first == string::npos) parts.push_back("null");
        else parts.push_back(part.substr(first, last - first + 1));
    }
    if (parts.empty() || parts[0] == "null") return nullptr;
    Node* root = new Node(stoi(parts[0]));
    queue<Node*> q;
    q.push(root);
    int i = 1;
    while (!q.empty() && i < (int)parts.size()) {
        Node* curr = q.front(); q.pop();
        if (i < (int)parts.size() && parts[i] != "null") {
            curr->left = new Node(stoi(parts[i]));
            q.push(curr->left);
        }
        i++;
        if (i < (int)parts.size() && parts[i] != "null") {
            curr->right = new Node(stoi(parts[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

string _serializeGraph(Node* head) {
    if (!head) return "[]";
    map<Node*, int> node_to_idx;
    vector<Node*> nodes;
    queue<Node*> q;
    q.push(head);
    node_to_idx[head] = 1;
    nodes.push_back(head);
    int head_idx = 0;
    while(head_idx < (int)nodes.size()){
        Node* curr = nodes[head_idx++];
        for(Node* nb : curr->neighbors){
            if(nb && node_to_idx.find(nb) == node_to_idx.end()){
                node_to_idx[nb] = nodes.size() + 1;
                nodes.push_back(nb);
            }
        }
    }
    sort(nodes.begin(), nodes.end(), [](Node* a, Node* b){ return a->val < b->val; });
    string res = "";
    for(int i=0; i<(int)nodes.size(); ++i){
        res += "[";
        for(int j=0; j<(int)nodes[i]->neighbors.size(); ++j){
            res += to_string(nodes[i]->neighbors[j]->val);
            if(j < (int)nodes[i]->neighbors.size()-1) res += ",";
        }
        res += "]";
        if(i < (int)nodes.size()-1) res += ",";
    }
    return "[" + res + "]";
}

string _serializeRandomList(Node* head) {
    if (!head) return "[]";
    map<Node*, int> node_to_idx;
    vector<Node*> nodes;
    Node* curr = head;
    int idx = 0;
    while (curr) {
        node_to_idx[curr] = idx++;
        nodes.push_back(curr);
        curr = curr->next;
    }
    string res = "";
    for (int i = 0; i < (int)nodes.size(); ++i) {
        res += "[" + to_string(nodes[i]->val) + ",";
        if (nodes[i]->random) res += to_string(node_to_idx[nodes[i]->random]);
        else res += "null";
        res += "]";
        if (i < (int)nodes.size() - 1) res += ",";
    }
    return "[" + res + "]";
}

string _serializeNextTree(Node* root) {
    if (!root) return "[]";
    string res = "";
    Node* leftMost = root;
    while (leftMost) {
        Node* curr = leftMost;
        while (curr) {
            res += to_string(curr->val) + ",";
            curr = curr->next;
        }
        res += "#,";
        Node* nextLevel = nullptr;
        curr = leftMost;
        while (curr && !nextLevel) {
            if (curr->left) nextLevel = curr->left;
            else if (curr->right) nextLevel = curr->right;
            curr = curr->next;
        }
        leftMost = nextLevel;
    }
    if (res.size() > 0 && res.back() == ',') res.pop_back();
    return "[" + res + "]";
}

string _serializeNode(Node* head) {
    if (!head) return "[]";
    if (!head->neighbors.empty()) return _serializeGraph(head);
    return _serializeRandomList(head);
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
template<>
Node* _parseValue<Node*>(string s) { return _buildNodeList(s); }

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
struct _is_vector : std::false_type {};
template<typename... Ts>
struct _is_vector<std::vector<Ts...>> : std::true_type {};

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
    else if constexpr (is_floating_point_v<T>) {
        if (val == (long long)val) return to_string((long long)val);
        stringstream ss;
        ss << fixed << setprecision(6) << val;
        string s = ss.str();
        if (s.find('.') != string::npos) {
            s.erase(s.find_last_not_of('0') + 1, string::npos);
            if(s.back() == '.') s.pop_back();
        }
        return s;
    }
    else if constexpr (_is_vector<T>::value) return _serializeArray(val);
    else return "unsupported_type";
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
    return _serializeArray(m);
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
"""

PY_COMMON_BASE = r"""import sys
import json
import re
import math
import heapq
import bisect
import operator
import random
import traceback
from math import *
from collections import *
from typing import List, Optional, Any
from functools import *
from itertools import *
from heapq import *
from bisect import *
from operator import xor, or_, and_, add, sub, mul, truediv

sys.setrecursionlimit(20000)

# Mock for LC-157, 158
def read4(buf4):
    if not hasattr(read4, "data"): return 0
    n = min(4, len(read4.data))
    for i in range(n): buf4[i] = read4.data[i]
    read4.data = read4.data[n:]
    return n

# Mock for LC-278
def isBadVersion(version):
    return getattr(isBadVersion, "target", 0) == version

# Mock pandas for SQL/Pandas problems
class PandasMock:
    def DataFrame(self, *args, **kwargs): return self
    def __getattr__(self, name): return self
    def __call__(self, *args, **kwargs): return self
pd = PandasMock()
sys.modules['pandas'] = pd

class NestedInteger:
    def __init__(self, value=None):
        if value is None:
            self._list = []
            self._integer = None
        elif isinstance(value, int):
            self._integer = value
            self._list = None
        else:
            self._list = value
            self._integer = None
    def isInteger(self): return self._integer is not None
    def getInteger(self): return self._integer
    def setInteger(self, value):
        self._integer = value
        self._list = None
    def setList(self):
        self._list = []
        self._integer = None
    def add(self, ni):
        if self._list is not None: self._list.append(ni)
    def getList(self): return self._list

# Mock for SortedSet/SortedList (e.g. LC-220)
class SortedSet(list):
    def __init__(self, iterable=None):
        if iterable:
            super().__init__(sorted(set(iterable)))
        else:
            super().__init__()
    def add(self, val):
        if val not in self:
            bisect.insort(self, val)
    def discard(self, val):
        if val in self: self.remove(val)
    def bisect_left(self, val):
        return bisect.bisect_left(self, val)
    def bisect_right(self, val):
        return bisect.bisect_right(self, val)
    def __getitem__(self, index):
        return super().__getitem__(index)

def _resolve_list_node(head, val=None, index=None):
    if val is None and index is None: return None
    curr = head
    i = 0
    while curr:
        if (val is not None and curr.val == val) or (index is not None and i == index):
            return curr
        curr = curr.next
        i += 1
    return None

def _resolve_tree_node(root, val):
    if val is None or not isinstance(val, int): return val
    if not root: return None
    queue = deque([root])
    while queue:
        curr = queue.popleft()
        if curr:
            if curr.val == val: return curr
            queue.append(curr.left)
            queue.append(curr.right)
    return None

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None, next=None):
        self.val = val
        self.left = left
        self.right = right
        self.next = next

class Node:
    def __init__(self, val=0, neighbors=None, left=None, right=None, next=None, random=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
        self.left = left
        self.right = right
        self.next = next
        self.random = random

def _build_list(nodes):
    if nodes is None or isinstance(nodes, ListNode): return nodes
    if isinstance(nodes, int): return nodes
    if not nodes: return None
    dummy = ListNode()
    curr = dummy
    for val in nodes:
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next

def _build_tree(nodes):
    if nodes is None or isinstance(nodes, TreeNode): return nodes
    if isinstance(nodes, int): return nodes
    if not nodes or nodes[0] is None: return None
    root = TreeNode(nodes[0])
    queue = deque([root])
    i = 1
    while queue and i < len(nodes):
        curr = queue.popleft()
        if i < len(nodes) and nodes[i] is not None:
            curr.left = TreeNode(nodes[i])
            queue.append(curr.left)
        i += 1
        if i < len(nodes) and nodes[i] is not None:
            curr.right = TreeNode(nodes[i])
            queue.append(curr.right)
        i += 1
    return root

def _build_nested_integer(data):
    if isinstance(data, int):
        return NestedInteger(data)
    ni = NestedInteger()
    for item in data:
        ni.add(_build_nested_integer(item))
    return ni

def _serialize_nested_integer(ni):
    if ni.isInteger():
        return ni.getInteger()
    return [_serialize_nested_integer(item) for item in ni.getList()]

def _build_node_tree(data):
    if data is None or isinstance(data, Node): return data
    if not data or data[0] is None: return None
    root = Node(data[0])
    queue = deque([root])
    i = 1
    while queue and i < len(data):
        curr = queue.popleft()
        if i < len(data) and data[i] is not None:
            curr.left = Node(data[i])
            queue.append(curr.left)
        i += 1
        if i < len(data) and data[i] is not None:
            curr.right = Node(data[i])
            queue.append(curr.right)
        i += 1
    return root

def _build_graph(adj):
    if not adj: return None
    nodes = {i+1: Node(i+1) for i in range(len(adj))}
    for i, neighbors in enumerate(adj):
        nodes[i+1].neighbors = [nodes[neigh] for neigh in neighbors]
    return nodes[1] if nodes else None

def _build_random_list(data):
    if not data: return None
    nodes = [Node(val) for val, _ in data]
    for i, (_, rand_idx) in enumerate(data):
        if i + 1 < len(nodes): nodes[i].next = nodes[i+1]
        if rand_idx is not None and rand_idx < len(nodes): nodes[i].random = nodes[rand_idx]
    return nodes[0]

def _serialize_list(head):
    res = []
    curr = head
    visited = set()
    while curr and id(curr) not in visited:
        res.append(curr.val)
        visited.add(id(curr))
        curr = curr.next
    return res

def _serialize_tree(root):
    if not root: return []
    res = []
    queue = deque([root])
    while queue:
        curr = queue.popleft()
        if curr:
            res.append(curr.val)
            queue.append(curr.left)
            queue.append(curr.right)
        else:
            res.append(None)
    while res and res[-1] is None:
        res.pop()
    return res

def _serialize_graph(node):
    if not node: return []
    nodes = {}
    def dfs(n):
        if n and n.val not in nodes:
            nodes[n.val] = n
            for neigh in n.neighbors:
                dfs(neigh)
    dfs(node)
    res = []
    for i in range(1, len(nodes) + 1):
        if i in nodes:
            res.append([neigh.val for neigh in nodes[i].neighbors])
        else:
            res.append([])
    return res

def _serialize_random_list(head):
    if not head: return []
    res = []
    nodes = []
    curr = head
    node_to_idx = {None: None}
    while curr:
        node_to_idx[curr] = len(nodes)
        nodes.append(curr)
        curr = curr.next
    for node in nodes:
        res.append([node.val, node_to_idx.get(node.random)])
    return res
"""

LEETCODE_SPJ_CODE = r"""
import sys
import json
import math

def normalize(obj):
    if isinstance(obj, float):
        # Handle precision with 6 decimal places (standard for LC)
        return round(obj, 6)
    if isinstance(obj, list):
        # Recursively normalize elements
        normalized_list = [normalize(x) for x in obj]
        try:
            # We use string representation for stable sorting of complex objects
            # For lists of lists, we sort the inner lists first (already done by recursion)
            # then sort the outer list.
            return sorted(normalized_list, key=lambda x: json.dumps(x, sort_keys=True))
        except:
            return normalized_list
    if isinstance(obj, dict):
        return {k: normalize(v) for k, v in sorted(obj.items())}
    if isinstance(obj, bool):
        # Normalize booleans to lowercase string for stable cross-language comparison
        return str(obj).lower()
    if isinstance(obj, str):
        # Remove whitespace and normalize to lowercase
        return obj.strip().lower()
    return obj

def compare(user_out, ans_out):
    try:
        # Standardize whitespace and parse as JSON
        user_clean = user_out.strip().replace('\xa0', ' ')
        ans_clean = ans_out.strip().replace('\xa0', ' ')
        
        user_obj = json.loads(user_clean)
        ans_obj = json.loads(ans_clean)
        
        return normalize(user_obj) == normalize(ans_obj)
    except:
        # Fallback to normalized string comparison if not JSON
        # Standardize spaces and ignore minor formatting differences
        u = "".join(user_out.split()).lower()
        a = "".join(ans_out.split()).lower()
        return u == a or u in a or a in u

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(1)
        
    user_out_path = sys.argv[2]
    in_path = sys.argv[1]
    ans_out_path = in_path.rsplit('.', 1)[0] + '.out'
    
    try:
        with open(user_out_path, 'r') as f: user_out = f.read()
        with open(ans_out_path, 'r') as f: ans_out = f.read()
        
        if compare(user_out, ans_out):
            sys.exit(0)
        else:
            sys.exit(1)
    except Exception as e:
        print(f"SPJ Error: {e}", file=sys.stderr)
        sys.exit(1)
"""

class Command(BaseCommand):
    help = 'Import LeetCode problems from doocs/leetcode'

    def extract_signatures(self, content):
        cpp_sign = None
        py_sign = None
        java_sign = None
        js_sign = None
        go_sign = None
        c_sign = None
        
        # 1. Python
        py_blocks = re.findall(r'```python\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        py_code = ""
        for block in py_blocks:
            # Find the "class Solution" block specifically to avoid extracting methods from helper classes
            sol_class_match = re.search(r'class\s+Solution\s*(?:\(.*?\))?\s*:(.*?)(?=\nclass|\n#|$)', block, re.DOTALL)
            class_content = sol_class_match.group(1) if sol_class_match else block
            
            methods = re.findall(r'def\s+(\w+)\s*\(\s*self\s*(?:,\s*(.*?))?\)\s*(?:->\s*(.*?))?\s*:', class_content, re.DOTALL)
            if methods:
                valid_methods = []
                for name, raw_args, ret in methods:
                    if name.startswith('_') and name != '__init__': continue
                    args_list = []
                    if raw_args:
                        depth = 0; current_arg = ""
                        for char in raw_args:
                            if char == '[': depth += 1
                            elif char == ']': depth -= 1
                            if char == ',' and depth == 0:
                                args_list.append(current_arg.strip())
                                current_arg = ""
                            else: current_arg += char
                        if current_arg: args_list.append(current_arg.strip())
                    valid_methods.append({"name": name, "args": args_list, "return_type": ret.strip() if ret else "Any"})
                if valid_methods:
                    # Prefer standard Solution method over Constructor if both exist
                    idx = 0
                    if len(valid_methods) > 1 and valid_methods[0]["name"] == "__init__":
                        idx = 1
                    py_sign = valid_methods[idx]
                    py_sign["all_methods"] = valid_methods
                    # Generate stub instead of using full block
                    py_code = "class Solution:\n"
                    for m in valid_methods:
                        ret_part = f" -> {m['return_type']}" if m['return_type'] != 'Any' else ""
                        py_code += f"    def {m['name']}(self, {', '.join(m['args'])}){ret_part}:\n        pass\n"
                    break

        # 2. C++
        cpp_blocks = re.findall(r'```c(?:pp|\+\+)?\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        cpp_code = ""
        for block in cpp_blocks:
            # Find any class block (not just Solution)
            class_match = re.search(r'class\s+(\w+)\s*\{', block, re.DOTALL)
            actual_class_name = class_match.group(1) if class_match else "Solution"
            class_content = block
            if class_match:
                # Extract from class declaration to closing };
                start = class_match.start()
                depth = 0
                end = start
                for ci in range(start, len(block)):
                    if block[ci] == '{': depth += 1
                    elif block[ci] == '}': 
                        depth -= 1
                        if depth == 0:
                            end = ci + 1
                            break
                class_content = block[start:end]
            
            # Split class_content into lines and track public/private sections
            lines = class_content.split('\n')
            is_public = True  # LeetCode stubs typically start with public:
            public_section = ""
            for cline in lines:
                stripped = cline.strip()
                if stripped.startswith("public:"):
                    is_public = True
                    public_section += cline + "\n"
                elif stripped.startswith("private:") or stripped.startswith("protected:"):
                    is_public = False
                elif is_public:
                    public_section += cline + "\n"
            
            # Parse methods from public section only
            methods = re.findall(r'([\w<>,:\s\*&]+?)\s+(\w+)\s*\(([^)]*)\)\s*[^{]*\{', public_section)
            if methods:
                valid_methods = []
                for ret, name, args in methods:
                    ret = ret.strip()
                    name = name.strip()
                    if name in ["if", "for", "while", "switch", "return", "vector", "string", "Solution", "ListNode", "TreeNode", "Node"]: continue
                    if name == actual_class_name: continue  # Skip constructor
                    if "public:" in ret: ret = ret.split("public:")[-1].strip()
                    valid_methods.append({"return_type": ret, "name": name, "args": [arg.strip() for arg in args.split(',') if arg.strip()]})
                
                # For Design problems, add constructor as the first method
                if actual_class_name != "Solution":
                    # Find constructor args
                    ctor_match = re.search(rf'{actual_class_name}\s*\(([^)]*)\)', class_content)
                    ctor_args = []
                    if ctor_match and ctor_match.group(1).strip():
                        ctor_args = [arg.strip() for arg in ctor_match.group(1).split(',') if arg.strip()]
                    valid_methods.insert(0, {"return_type": "void", "name": actual_class_name, "args": ctor_args, "is_constructor": True})
                
                if valid_methods:
                    cpp_sign = valid_methods[0]
                    cpp_sign["all_methods"] = valid_methods
                    cpp_sign["class_name"] = actual_class_name
                    # Generate stub
                    cpp_code = f"class {actual_class_name} {{\npublic:\n"
                    for m in valid_methods:
                        if m.get("is_constructor"):
                            cpp_code += f"    {m['name']}({', '.join(m['args'])}) {{\n        \n    }}\n"
                        else:
                            cpp_code += f"    {m['return_type']} {m['name']}({', '.join(m['args'])}) {{\n        \n    }}\n"
                    cpp_code += "};"
                    break

        # 3. Java
        java_blocks = re.findall(r'```java\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        java_code = ""
        for block in java_blocks:
            methods = re.findall(r'(?:public|private|protected|static|\s)+([\w<>\[\]]+)\s+(\w+)\s*\(([^)]*)\)\s*[^{]*\{', block)
            if methods:
                valid_methods = []
                for ret, name, args in methods:
                    if name in ["if", "for", "while", "switch", "return"]: continue
                    valid_methods.append({"return_type": ret.strip(), "name": name.strip(), "args": [arg.strip() for arg in args.split(',') if arg.strip()]})
                if valid_methods:
                    java_sign = valid_methods[0]
                    java_sign["all_methods"] = valid_methods
                    # Generate stub
                    java_code = "class Solution {\n"
                    for m in valid_methods:
                         java_code += f"    public {m['return_type']} {m['name']}({', '.join(m['args'])}) {{\n        \n    }}\n"
                    java_code += "}"
                    break

        # 4. JavaScript/TypeScript
        js_blocks = re.findall(r'```(?:javascript|js|typescript|ts)\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        js_code = ""
        for block in js_blocks:
            methods = re.findall(r'(?:var|const|let)?\s*(\w+)\s*=\s*function\s*\((.*?)\)', block)
            if not methods: methods = re.findall(r'function\s+(\w+)\s*\((.*?)\)', block)
            if not methods: methods = re.findall(r'(\w+)\s*\(([^)]*)\)\s*[^{]*\{', block) # class methods
            if methods:
                valid_methods = []
                for name, args in methods:
                    if name in ["if", "for", "while", "switch", "return", "Constructor"]: continue
                    # Handle TS type annotations in args
                    cleaned_args = []
                    for arg in args.split(','):
                        arg = arg.strip()
                        if not arg: continue
                        if ':' in arg: arg = arg.split(':')[0].strip()
                        cleaned_args.append(arg)
                    valid_methods.append({"name": name.strip(), "args": cleaned_args, "return_type": "any"})
                if valid_methods:
                    js_sign = valid_methods[0]
                    js_sign["all_methods"] = valid_methods
                    # Generate clean JS stub (NO TYPES)
                    js_code = ""
                    for m in valid_methods:
                        js_code += f"var {m['name']} = function({', '.join(m['args'])}) {{\n    \n}};\n"
                    break

        # 5. Go
        go_blocks = re.findall(r'```go\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        go_code = ""
        for block in go_blocks:
            methods = re.findall(r'func\s*(?:\(\s*\w+\s+\*?\w+\s*\)\s*)?(\w+)\s*\(([^)]*)\)\s*([^{]*)', block)
            if methods:
                valid_methods = []
                for name, args, ret in methods:
                    if name in ["main", "init"]: continue
                    # Clean Go args (remove types for the stub)
                    cleaned_args = []
                    for arg in args.split(','):
                        arg = arg.strip()
                        if not arg: continue
                        parts = arg.split()
                        if parts: cleaned_args.append(parts[0]) # Name is first
                    valid_methods.append({"name": name.strip(), "args": [arg.strip() for arg in args.split(',') if arg.strip()], "return_type": ret.strip()})
                if valid_methods:
                    go_sign = valid_methods[0]
                    go_sign["all_methods"] = valid_methods
                    # Generate clean Go stub
                    go_code = ""
                    for m in valid_methods:
                        go_code += f"func {m['name']}({', '.join(m['args'])}) {m['return_type']} {{\n    \n}}\n"
                    break

        # 6. C
        c_blocks = re.findall(r'```c\s*\n(.*?)\n```', content, re.DOTALL | re.IGNORECASE)
        c_code = ""
        for block in c_blocks:
            methods = re.findall(r'([\w\s\*]+)\s+(\w+)\s*\(([^)]*)\)\s*[^{]*\{', block)
            if methods:
                valid_methods = []
                for ret, name, args in methods:
                    if name in ["if", "for", "while", "return", "malloc", "free", "printf"]: continue
                    valid_methods.append({"return_type": ret.strip(), "name": name.strip(), "args": [arg.strip() for arg in args.split(',') if arg.strip()]})
                if valid_methods:
                    c_sign = valid_methods[0]
                    c_sign["all_methods"] = valid_methods
                    # Generate stub
                    c_code = ""
                    for m in valid_methods:
                        c_code += f"{m['return_type']} {m['name']}({', '.join(m['args'])}) {{\n    \n}}\n"
                    break
            
        def clean_code(code, lang):
            if not code: return ""
            # Strip imports and package declarations
            lines = code.split('\n')
            cleaned = []
            for line in lines:
                l = line.strip()
                if not l: cleaned.append(line)
                elif lang == 'java' and l.startswith('import '): continue
                elif lang == 'go' and (l.startswith('package ') or l.startswith('import ')): continue
                elif lang == 'cpp' and (l.startswith('#include') or l.startswith('using namespace')): continue
                else: cleaned.append(line)
            return '\n'.join(cleaned).strip()

        # Cross-language fallback for Python if missing
        if not py_sign:
            ref = cpp_sign or java_sign or js_sign
            if ref:
                print(f"Fallback: Inferred py_sign from {('cpp' if ref==cpp_sign else 'java' if ref==java_sign else 'js')}")
                py_sign = {
                    "name": ref["name"],
                    "args": [arg.split()[-1].strip('*&') if ' ' in arg else arg for arg in ref["args"]],
                    "return_type": "Any",
                    "all_methods": [ref]
                }
                if not py_code:
                    py_code = f"class Solution:\n    def {py_sign['name']}(self, {', '.join(py_sign['args'])}):\n        pass\n"

        return (cpp_sign, clean_code(cpp_code, 'cpp')), (py_sign, clean_code(py_code, 'python')), (java_sign, clean_code(java_code, 'java')), (js_sign, clean_code(js_code, 'javascript')), (go_sign, clean_code(go_code, 'go')), (c_sign, clean_code(c_code, 'c'))

    def generate_cpp_wrapper(self, sign, description=""):
        if not sign:
            return CPP_COMMON_BASE, ""
            
        arg_names = [arg.split()[-1].strip().replace('&', '').replace('*', '') for arg in sign["args"]] if sign and sign.get("args") else []
        arg_types = []
        if sign and sign.get("args"):
            for arg in sign["args"]:
                parts = arg.split()
                if parts: arg_types.append(" ".join(parts[:-1]).replace('&', '').strip())

        parsing_logic = []
        call_args = []
        wrapper_prepend = CPP_COMMON_BASE
        
        # Pattern Detection for Smart Normalization
        desc_lower = description.lower() if description else ""
        is_inplace = any(kw in desc_lower for kw in ["in-place", "modify the input", "return the new length", "modify matrix", "modify the matrix", "modify the original matrix"])
        is_unordered = any(kw in desc_lower for kw in ["any order", "order does not matter", "return the permutations", "return the combinations", "permutation of", "combination of"])
        is_precision = any(kw in desc_lower for kw in ["10^-5", "10-5", "10^-6", "10-6", "decimal places", "precision", "within 10-"])
        
        # If return type is a container of containers, it's almost always unordered
        if sign and sign.get("return_type", "").startswith("vector<vector<"):
            is_unordered = True
        
        # If return type is void, it's strictly in-place
        if sign and sign.get("return_type") == "void":
            is_inplace = True
        
        # Detect if return-by-input is used (e.g. removeDuplicates returns int but modifies array)
        if sign and any(t in sign.get("return_type", "") for t in ["int", "long"]) and \
           any("vector" in arg for arg in arg_types):
             if any(kw in desc_lower for kw in ["in-place", "modify the input", "removeDuplicates", "removeElement"]):
                 is_inplace = True
        
        # Linked List and Tree problems that return a node are NEVER strictly in-place-only
        if sign and any(t in sign.get("return_type", "") for t in ["ListNode", "TreeNode"]):
            is_inplace = False

        if "findCelebrity" in sign["name"]:
            wrapper_prepend = """
vector<vector<int>> _global_graph;
bool knows(int a, int b) { return _global_graph[a][b]; }
"""
            parsing_logic.append("""
        // Parse hidden graph for Interactive API
        size_t graph_start = line.find("graph");
        if (graph_start != string::npos) {
            size_t v_start = line.find("[[", graph_start);
            size_t v_end = line.find("]]", v_start);
            if (v_start != string::npos && v_end != string::npos) {
                string content = line.substr(v_start + 1, v_end - v_start);
                _global_graph.clear();
                size_t sub_start = 0;
                while ((sub_start = content.find("[", sub_start)) != string::npos) {
                    size_t sub_end = content.find("]", sub_start);
                    string sub_content = content.substr(sub_start + 1, sub_end - sub_start - 1);
                    for (char &c : sub_content) if (c == ',') c = ' ';
                    stringstream ss(sub_content);
                    vector<int> row; int n;
                    while (ss >> n) row.push_back(n);
                    _global_graph.push_back(row);
                    sub_start = sub_end + 1;
                }
            }
        }""")
        elif "guessNumber" in sign["name"]:
            wrapper_prepend = """
int _global_pick;
int guess(int n) { if(n == _global_pick) return 0; return (n < _global_pick ? 1 : -1); }
"""
            parsing_logic.append("""
        // Parse hidden pick for Interactive API
        size_t pick_start = line.find("pick");
        if (pick_start != string::npos) {
            size_t pick_eq = line.find("=", pick_start);
            if (pick_eq != string::npos) {
                stringstream ss(line.substr(pick_eq + 1));
                ss >> _global_pick;
            }
        }""")
        elif "isBadVersion" in sign["args"] or "firstBadVersion" in sign["name"]:
            wrapper_prepend = """
int _global_bad;
bool isBadVersion(int version) { return version >= _global_bad; }
"""
            parsing_logic.append("""
        // Parse hidden bad for Interactive API
        size_t bad_start = line.find("bad");
        if (bad_start != string::npos) {
            size_t bad_eq = line.find("=", bad_start);
            if (bad_eq != string::npos) {
                stringstream ss(line.substr(bad_eq + 1));
                ss >> _global_bad;
            }
        }""")

        for arg in sign["args"]:
            # e.g., "vector<int>& nums", "int target", "ListNode *head"
            parts = arg.split()
            if not parts: continue
            arg_name = parts[-1].strip()
            arg_type = " ".join(parts[:-1]).strip()
            
            # Clean up arg_name and arg_type (handle * and & at start of name)
            while arg_name and arg_name[0] in ('*', '&'):
                arg_type += arg_name[0]
                arg_name = arg_name[1:]
            
            # For the local variable declaration, we don't want the reference part
            decl_type = arg_type.replace('&', '').strip()
            call_args.append(arg_name)
            
            if decl_type.startswith("vector<vector<"):
                inner_t = decl_type[14:-1] # Fixed slice: vector<vector<T>> -> T
                if inner_t.endswith(">"): inner_t = inner_t[:-1]
                parsing_logic.append(f"""
        // Parse {arg_name}
        {decl_type} {arg_name};
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start == string::npos) {arg_name}_start = search_pos; 
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_start >= search_pos) {{
            // Balanced bracket parsing
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = _parseAsMatrix<{inner_t}>(content);
                search_pos = {arg_name}_v_end + 1;
            }}
        }}
""")
            elif decl_type.startswith("vector<"):
                inner_t = decl_type[7:-1]
                parsing_logic.append(f"""
        // Parse {arg_name}
        {decl_type} {arg_name};
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start == string::npos) {arg_name}_start = search_pos; 
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_start >= search_pos) {{
            // Balanced bracket parsing
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = _parseAsArray<{inner_t}>(content);
                search_pos = {arg_name}_v_end + 1;
            }}
        }}
""")
            elif arg_type.startswith("vector<"):
                inner_t = arg_type[7:-1]
                parsing_logic.append(f"""
        // Parse {arg_name}
        {arg_type} {arg_name};
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start == string::npos) {arg_name}_start = search_pos; 
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_start >= search_pos) {{
            // Balanced bracket parsing
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = _parseAsArray<{inner_t}>(content);
                search_pos = {arg_name}_v_end + 1;
            }}
        }}
""")
            elif "int" == arg_type or "long" in arg_type or "double" == arg_type or "float" == arg_type:
                interactive_fallback_cpp = ""
                if "findCelebrity" in sign["name"]:
                    interactive_fallback_cpp = f"""
        // Interactive Fallback: If {arg_name} is 'n' and missing, use graph size
        if (string("{arg_name}") == "n" && {arg_name} == 0 && !_global_graph.empty()) {arg_name} = _global_graph.size();"""

                parsing_logic.append(f"""
        // Parse {arg_name}
        {arg_type} {arg_name} = 0;
        size_t {arg_name}_pos = line.find("{arg_name}", search_pos);
        if ({arg_name}_pos != string::npos) {{
            size_t {arg_name}_eq = line.find("=", {arg_name}_pos);
            if ({arg_name}_eq != string::npos) {{
                stringstream ss(line.substr({arg_name}_eq + 1));
                ss >> {arg_name};
                search_pos = {arg_name}_eq + 1;
            }}
        }} else {{
            // Fallback: try next '=' or raw value
            size_t next_eq = line.find("=", search_pos);
            if (next_eq != string::npos) {{
                stringstream ss(line.substr(next_eq + 1));
                ss >> {arg_name};
                search_pos = next_eq + 1;
            }} else {{
                while (search_pos < line.length() && !isdigit(line[search_pos]) && line[search_pos] != '-' && line[search_pos] != '.') search_pos++;
                stringstream ss(line.substr(search_pos));
                if (ss >> {arg_name}) {{
                    string tmp; stringstream ss2(line.substr(search_pos)); ss2 >> tmp;
                    search_pos += tmp.length();
                }}
            }}
        }}{interactive_fallback_cpp}
""")
            elif "string" == arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        string {arg_name} = "";
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start != string::npos) {{
            size_t {arg_name}_eq = line.find("=", {arg_name}_start);
            if ({arg_name}_eq != string::npos) {{
                size_t v_start = line.find("\\"", {arg_name}_eq);
                size_t v_end = line.find("\\"", v_start + 1);
                if (v_start != string::npos && v_end != string::npos && v_start >= search_pos) {{
                    {arg_name} = line.substr(v_start + 1, v_end - v_start - 1);
                    search_pos = v_end + 1;
                }}
            }}
        }} else {{
            if (search_pos < line.size()) {{
                string sub = line.substr(search_pos);
                if (sub[0] == '"') {{
                    size_t v_end = sub.find('"', 1);
                    if (v_end != string::npos) {{
                        {arg_name} = sub.substr(1, v_end - 1);
                        search_pos += v_end + 1;
                    }}
                }} else {{
                    {arg_name} = sub;
                    search_pos = line.size();
                }}
            }}
        }}
""")
            elif "bool" == arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        bool {arg_name} = false;
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start != string::npos) {{
            string sub = line.substr({arg_name}_start);
            size_t eq = sub.find('=');
            if (eq != string::npos) {{
                string val = sub.substr(eq + 1);
                if (val.find("true") != string::npos || val.find("1") != string::npos) {arg_name} = true;
                search_pos = {arg_name}_start + eq + 1;
            }}
        }} else {{
            string sub = line.substr(search_pos);
            if (sub.find("true") != string::npos || sub.find("1") == 0) {{
                {arg_name} = true;
                search_pos += (sub.find("true") == 0 ? 4 : 1);
            }}
        }}
""")
            elif "ListNode*" in arg_type and "vector" not in arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        ListNode* {arg_name} = nullptr;
        size_t {arg_name}_v_start = line.find("[", search_pos);
        if ({arg_name}_v_start != string::npos) {{
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = _buildList(content);
                search_pos = {arg_name}_v_end + 1;
            }} else search_pos = line.length();
        }} else search_pos = line.length();""")
                # Always look for 'pos' to link cycles if we find a head
                parsing_logic.append(f"""
        // Optional pos parsing for cycle linking
        int _pos_{arg_name} = -1;
        size_t _pos_lookup_start = search_pos;
        size_t _pos_digit = line.find_first_of("-0123456789", _pos_lookup_start);
        size_t _next_bracket = line.find("[", _pos_lookup_start);
        if (_pos_digit != string::npos && (_next_bracket == string::npos || _pos_digit < _next_bracket)) {{
            size_t _val_end = line.find_first_not_of("-0123456789", _pos_digit);
            _pos_{arg_name} = stoi(line.substr(_pos_digit, _val_end - _pos_digit));
            search_pos = _val_end;
        }}
        if ({arg_name} && _pos_{arg_name} != -1) {{
            ListNode* curr = {arg_name};
            ListNode* cycle_node = nullptr;
            ListNode* tail = nullptr;
            int idx = 0;
            while (curr) {{
                if (idx == _pos_{arg_name}) cycle_node = curr;
                if (!curr->next) tail = curr;
                curr = curr->next;
                idx++;
            }}
            if (tail && cycle_node) tail->next = cycle_node;
        }}""")
            elif "TreeNode*" in arg_type and "vector" not in arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        TreeNode* {arg_name} = nullptr;
        size_t {arg_name}_v_start = line.find("[", search_pos);
        if ({arg_name}_v_start != string::npos) {{
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = _buildTree(content);
                search_pos = {arg_name}_v_end + 1;
            }} else search_pos = line.length();
        }} else search_pos = line.length();""")
            elif "Node*" in arg_type and "vector" not in arg_type:
                method_name = sign.get("name", "")
                builder = "_buildNodeList" if method_name != "connect" else "_buildNodeTree"
                parsing_logic.append(f"""
        // Parse {arg_name}
        Node* {arg_name} = nullptr;
        size_t {arg_name}_v_start = line.find("[", search_pos);
        if ({arg_name}_v_start != string::npos) {{
            int depth = 0;
            size_t {arg_name}_v_end = string::npos;
            for (size_t i = {arg_name}_v_start; i < line.length(); ++i) {{
                if (line[i] == '[') depth++;
                else if (line[i] == ']') {{
                    depth--;
                    if (depth == 0) {{ {arg_name}_v_end = i; break; }}
                }}
            }}
            if ({arg_name}_v_end != string::npos) {{
                string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
                {arg_name} = {builder}(content);
                search_pos = {arg_name}_v_end + 1;
            }} else search_pos = line.length();
        }} else search_pos = line.length();""")
            else:
                parsing_logic.append(f"        // Unknown type for {arg_name}: {arg_type}")

        is_design = sign and "all_methods" in sign and len(sign["all_methods"]) > 1

        interactive_logic_cpp = ""
        if sign:
            name_lower = sign.get("name", "").lower()
            if "celebrity" in name_lower:
                interactive_logic_cpp = r"""
        // Parse hidden graph for findCelebrity
        size_t graph_pos = line.find("graph");
        if (graph_pos != string::npos) {
            size_t g_start = line.find("[[", graph_pos);
            if (g_start != string::npos) {
                int d = 0; size_t g_end = string::npos;
                for (size_t i = g_start; i < line.length(); ++i) {
                    if (line[i] == '[') d++;
                    else if (line[i] == ']') { d--; if (d == 0) { g_end = i; break; } }
                }
                if (g_end != string::npos) {
                    _global_graph = _parseAsMatrix<int>(line.substr(g_start, g_end - g_start + 1));
                }
            }
        }"""
            elif "guessnumber" in name_lower:
                interactive_logic_cpp = r"""
        // Parse hidden pick for guessNumber
        size_t pick_pos = line.find("pick");
        if (pick_pos != string::npos) {
            size_t val_start = line.find_first_of("0123456789", pick_pos);
            if (val_start != string::npos) {
                size_t val_end = line.find_first_not_of("0123456789", val_start);
                _global_pick = stoi(line.substr(val_start, val_end - val_start));
            }
        }"""
            elif "firstbadversion" in name_lower:
                interactive_logic_cpp = r"""
        // Parse hidden bad for firstBadVersion
        size_t bad_pos = line.find("bad");
        if (bad_pos != string::npos) {
            size_t val_start = line.find_first_of("0123456789", bad_pos);
            if (val_start != string::npos) {
                size_t val_end = line.find_first_not_of("0123456789", val_start);
                _global_bad_version = stoi(line.substr(val_start, val_end - val_start));
            }
        }"""

        if is_design:
            # Get class name: prefer explicit class_name, then constructor name from all_methods[0]
            class_name = sign.get("class_name", "")
            if not class_name or class_name == "Solution":
                # Constructor is always first in all_methods for Design problems
                first_method = sign.get("all_methods", [{}])[0]
                if first_method.get("is_constructor"):
                    class_name = first_method.get("name", "Solution")
                else:
                    class_name = "Solution"
            
            method_dispatches = []
            for i, m in enumerate(sign.get("all_methods", [])):
                name = m.get("name", "")
                args = m.get("args", [])
                ret = m.get("return_type", "void")
                
                # Parse arguments for this method
                arg_parsers = []
                arg_call_names = []
                for j, arg in enumerate(args):
                    parts = arg.split()
                    if len(parts) >= 2:
                        a_type = " ".join(parts[:-1]).strip()
                    else:
                        a_type = arg.strip()
                    # Always use a{j} as variable name for consistency
                    var_name = f"a{j}"
                    arg_call_names.append(var_name)
                    # Use _parseAsArray if it's a vector, or _parseValue
                    if "vector" in a_type:
                        inner = a_type[a_type.find("<")+1 : a_type.rfind(">")]
                        if "vector<" in inner: # nested
                            p_type = inner[inner.find("<")+1 : inner.rfind(">")]
                            arg_parsers.append(f"{a_type} {var_name} = _parseAsMatrix<{p_type}>(m_args[{j}]);")
                        else:
                            arg_parsers.append(f"{a_type} {var_name} = _parseAsArray<{inner}>(m_args[{j}]);")
                    elif "*" in a_type:
                        arg_parsers.append(f"{a_type} {var_name} = _parseValue<{a_type}>(m_args[{j}]);")
                    else:
                        arg_parsers.append(f"{a_type} {var_name} = _parseValue<{a_type}>(m_args[{j}]);")
                
                dispatch_body = "\n                ".join(arg_parsers)
                call_args = ", ".join(arg_call_names)
                
                if i == 0: # Constructor
                    method_dispatches.append(f"""
            if (cmd == "{name}" || (i == 0 && cmd == "{class_name}")) {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                obj = new {class_name}({call_args});
                results.push_back("null");
            }}""")
                else: # Regular method
                    if ret == "void":
                        method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                obj->{name}({call_args});
                results.push_back("null");
            }}""")
                    elif "TreeNode*" in ret:
                        method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeTreeNode(res));
            }}""")
                    elif "ListNode*" in ret:
                        method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeListNode(res));
            }}""")
                    elif "vector<string>" in ret:
                        method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeArray(res));
            }}""")
                    elif "vector<" in ret:
                        inner = ret[ret.find("<")+1 : ret.rfind(">")]
                        if "vector<" in inner:
                           method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeMatrix(res));
            }}""")
                        else:
                           method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeArray(res));
            }}""")
                    else:
                        method_dispatches.append(f"""
            else if (cmd == "{name}") {{
                vector<string> m_args = _parseAsArray<string>(arg_str);
                {dispatch_body}
                auto res = obj->{name}({call_args});
                results.push_back(_serializeValue(res));
            }}""")

            dispatches_str = "\n".join(method_dispatches)
            output_logic = f"""
        // Parse Design problem input
        size_t c_start = line.find("[");
        if (c_start == string::npos) continue;
        int d = 0; size_t c_end = string::npos;
        for (size_t i = c_start; i < line.length(); ++i) {{
            if (line[i] == '[') d++;
            else if (line[i] == ']') {{ d--; if (d == 0) {{ c_end = i; break; }} }}
        }}
        if (c_end == string::npos) continue;
        vector<string> commands = _parseAsArray<string>(line.substr(c_start, c_end - c_start + 1));

        size_t a_start = line.find("[", c_end + 1);
        if (a_start == string::npos) continue;
        d = 0; size_t a_end = string::npos;
        for (size_t i = a_start; i < line.length(); ++i) {{
            if (line[i] == '[') d++;
            else if (line[i] == ']') {{ d--; if (d == 0) {{ a_end = i; break; }} }}
        }}
        if (a_end == string::npos) continue;
        vector<string> arguments = _parseAsArray<string>(line.substr(a_start, a_end - a_start + 1));

        results.clear();
        for (size_t i = 0; i < commands.size(); ++i) {{
            string cmd = commands[i];
            string arg_str = arguments[i];
            {dispatches_str}
            else results.push_back("null");
        }}
        string final_res = "[";
        for(size_t i=0; i<results.size(); ++i) {{
            final_res += results[i];
            if(i < results.size()-1) final_res += ",";
        }}
        cout << final_res + "]" << endl;
        if (obj) delete obj;
        search_pos = line.length();"""
        else:
            # Standard return or in-place
            ret_type = sign["return_type"]
            call_str = f'auto result = sol.{sign["name"]}({", ".join(call_args)});'
            result_var = "result"
            
            if ret_type == "void":
                target_arg = arg_names[0] if arg_names else ""
                target_type = arg_types[0] if arg_types else ""
                call_str = f'sol.{sign["name"]}({", ".join(call_args)});'
                ret_type = target_type
                result_var = target_arg

            normalization_code = ""
            if is_precision:
                normalization_code = "cout << fixed << setprecision(10); "
            
            if is_inplace:
                if sign and any(t == sign.get("return_type") for t in ["int", "long"]):
                    normalization_code += f"""
            if ({result_var} >= 0 && (size_t){result_var} <= {arg_names[0]}.size()) {{
                {arg_names[0]}.erase({arg_names[0]}.begin() + {result_var}, {arg_names[0]}.end());
                std::sort({arg_names[0]}.begin(), {arg_names[0]}.end());
            }}"""
                    result_var = arg_names[0]
                else:
                    normalization_code += f"std::sort({result_var}.begin(), {result_var}.end());" if "vector" in ret_type else ""
            elif is_unordered:
                if ret_type.startswith("vector<vector<"):
                    normalization_code += f"for(auto& r : {result_var}) std::sort(r.begin(), r.end()); std::sort({result_var}.begin(), {result_var}.end());"
                elif "vector" in ret_type:
                    normalization_code += f"std::sort({result_var}.begin(), {result_var}.end());"

            if sign.get("name") == "detectCycle":
                output_logic = f"{normalization_code}\n        if (!{result_var}) cout << \"no cycle\" << endl;\n        else {{\n            ListNode* curr = {arg_names[0] if arg_names else 'nullptr'};\n            int idx = 0;\n            while (curr && curr != {result_var}) {{ curr = curr->next; idx++; }}\n            cout << \"tail connects to node index \" << idx << endl;\n        }}"
            elif sign.get("name") == "getIntersectionNode":
                output_logic = f"{normalization_code}\n        if (!{result_var}) cout << \"No intersection\" << endl;\n        else cout << \"Intersected at '\" << {result_var}->val << \"'\" << endl;"
            elif "TreeNode" in ret_type:
                output_logic = f"{normalization_code}\n        " + (f"cout << _serializeNodeArray({result_var}) << endl;" if "vector<" in ret_type else f"cout << _serializeTreeNode({result_var}) << endl;")
            elif "ListNode" in ret_type:
                output_logic = f"{normalization_code}\n        " + (f"cout << _serializeNodeArray({result_var}) << endl;" if "vector<" in ret_type else f"cout << _serializeListNode({result_var}) << endl;")
            elif ret_type.startswith("vector<vector<"):
                output_logic = f"{normalization_code}\n        cout << _serializeMatrix({result_var}) << endl;"
            elif ret_type.startswith("vector<"):
                output_logic = f"{normalization_code}\n        cout << _serializeArray({result_var}) << endl;"
            else:
                output_logic = f"{normalization_code}\n        cout << _serializeValue({result_var}) << endl;"
            
            output_logic = f"{call_str}\n        {output_logic}"

        wrapper_append = f"""int main() {{
    string line;
    while (getline(cin, line)) {{
        if (line.empty()) continue;
        size_t search_pos = 0;
        {interactive_logic_cpp}
        {" ".join(parsing_logic)}
        
        // Optional auxiliary param parsing (pos, val, etc.)
        size_t next_comma = line.find(',', search_pos);
        size_t next_lb = line.find('[', search_pos);
        if (next_comma != string::npos && (next_lb == string::npos || next_comma < next_lb)) {{
            size_t next_eq = line.find('=', next_comma);
            if (next_eq != string::npos) {{
                size_t val_start = line.find_first_of("-0123456789\\\"", next_eq);
                if (val_start != string::npos) {{
                  if (line[val_start] == '\\"') {{
                      size_t val_end = line.find('"', val_start + 1);
                      if (val_end != string::npos) search_pos = val_end + 1;
                  }} else {{
                      size_t val_end = line.find_first_not_of("-0123456789", val_start);
                      search_pos = val_end;
                  }}
                }}
            }} else {{
                // Pos without eq? e.g. [1,2,3]\\n0
                size_t val_start = line.find_first_not_of(" ,\\n\\r\\t", next_comma + 1);
                if (val_start != string::npos) {{
                    size_t val_end = line.find_first_not_of("-0123456789", val_start);
                    search_pos = val_end;
                }}
            }}
        }}

        {f" {class_name}* obj = nullptr; vector<string> results;" if is_design else "        Solution sol;"}
        {output_logic}
    }}
    return 0;
}}"""
        return wrapper_prepend, wrapper_append

    def generate_py_wrapper(self, sign, cpp_sign=None, description="", problem_id=None):
        wrapper_prepend = PY_COMMON_BASE
        if not sign:
            return wrapper_prepend, ""
        
        def clean_arg(a):
            a = a.strip()
            if not a or a == 'self': return None
            # Handle Python 'name: type'
            if ':' in a: return a.split(':')[0].strip()
            # Handle C++ 'type name' or 'type'
            parts = a.split()
            if len(parts) > 1: return parts[-1].strip().replace('&', '').replace('*', '')
            # If only one part, it might be a name or a type
            name = parts[0].strip().replace('&', '').replace('*', '')
            if name.lower() in ["int", "string", "str", "bool", "vector", "listnode", "treenode", "node", "double", "float", "char"]:
                return None
            return name

        arg_names = [clean_arg(arg) for arg in sign["args"]] if sign else []
        arg_names = [n for n in arg_names if n]
        
        if cpp_sign and cpp_sign.get("args"):
             cpp_arg_names = [clean_arg(arg) for arg in cpp_sign["args"]]
             cpp_arg_names = [n for n in cpp_arg_names if n]
             # If Python names look like types or are empty, prefer C++ names if they look better
             if not arg_names or any(n.lower() in ["int", "string", "str"] for n in arg_names):
                 arg_names = cpp_arg_names

        # Pattern Detection for Smart Normalization (Python)
        desc_lower = description.lower() if description else ""
        is_inplace = False
        is_unordered = any(kw in desc_lower for kw in ["any order", "order does not matter", "return the permutations", "return the combinations"])
        ret_type_check = str(sign.get("return_type", "")) if sign else ""
        cpp_ret = str(cpp_sign.get("return_type", "")) if cpp_sign else ""
        
        # Smart detection for precision (float/double return types only)
        ret_is_float = any(t in ret_type_check.lower() or t in cpp_ret.lower() for t in ["float", "double", "decimal"])
        is_precision = ret_is_float and any(kw in desc_lower for kw in ["10^-5", "10-5", "10^-6", "10-6", "decimal places", "precision", "within 10-"])
        
        # In-place usually returns int, None, or List[None], or is void
        if (ret_type_check in ["int", "void", "None", "List[None]", "NoneType", ""] or "void" in cpp_ret or "int" in cpp_ret) and arg_names:
             is_void = (ret_type_check in ["void", "None", "NoneType", ""] or "void" in cpp_ret)
             if is_void or any(kw in desc_lower for kw in ["in-place", "removeduplicates", "removeelement"]):
                 is_inplace = True
             elif "modify" in desc_lower and "without modifying" not in desc_lower and "do not modify" not in desc_lower:
                 # Check if the function name suggests modification (e.g. rotate, reverse, sort)
                 if any(x in sign.get('name', '').lower() for x in ['rotate', 'sort', 'reverse', 'move', 'delete', 'remove']):
                     is_inplace = True
        
        # Linked List and Tree problems that return a node are NEVER strictly in-place-only
        if any(t in ret_type_check or t in cpp_ret for t in ["ListNode", "TreeNode"]):
            is_inplace = False
                 
        if "List[List" in ret_type_check:
            is_unordered = True
            # GRID/MATRIX problems should NOT be sorted even if they're in-place
            if any(kw in desc_lower for kw in ["board", "matrix", "grid"]):
                is_unordered = False

        interactive_logic = ""
        py_globals = ""
        if "findCelebrity" in sign["name"]:
            py_globals = "global _global_graph"
            interactive_logic = r"""
    # Parse hidden graph
    graph_match = re.search(r'graph\s*=\s*(\[\[.*?\]\])', line)
    if graph_match:
        _global_graph = json.loads(graph_match.group(1))
        def knows(a, b): return _global_graph[a][b]
        import builtins
        builtins.knows = knows
"""
        elif "guessNumber" in sign["name"]:
            py_globals = "global _global_pick"
            interactive_logic = r"""
    # Parse hidden pick
    pick_match = re.search(r'pick\s*=\s*(\d+)', line)
    if pick_match:
        _global_pick = int(pick_match.group(1))
        def guess(n):
            if n == _global_pick: return 0
            return 1 if n < _global_pick else -1
        import builtins
        builtins.guess = guess
"""

        # Python wrapper is easier
        wrapper_prepend += f"""
{py_globals if py_globals else ""}
_global_graph = []
_global_pick = 0
"""
        type_checks = ""
        arg_types = []
        if cpp_sign and cpp_sign.get("args"):
            for arg in cpp_sign["args"]:
                parts = arg.split()
                if parts: arg_types.append(" ".join(parts[:-1]).replace('&', '').strip())
        
        if not arg_types and sign and sign.get("args"):
            for arg in sign["args"]:
                if ':' in arg:
                    t = arg.split(':', 1)[1].strip()
                    arg_types.append(t)
                else:
                    arg_types.append("Any")
        for i, name in enumerate(arg_names):
            t = ""
            if cpp_sign and cpp_sign.get("args") and i < len(cpp_sign["args"]):
                t = cpp_sign["args"][i]
            elif sign and sign.get("args") and i < len(sign["args"]):
                t = sign["args"][i]
            
            if "TreeNode" in t:
                builder = "_build_tree"
                if "vector" in t or "List[" in t:
                    type_checks += f"    if '{name}' in res: res['{name}'] = [{builder}(x) for x in res['{name}'] if x is not None]\n"
                    type_checks += f"    if 'raw' in res and len({arg_names}) == 1: res['raw'] = [{builder}(x) for x in res['raw'] if x is not None]\n"
                else:
                    type_checks += f"    if '{name}' in res: res['{name}'] = {builder}(res['{name}'])\n"
                    type_checks += f"    elif 'raw' in res and len({arg_names}) == 1: res['raw'] = {builder}(res['raw'])\n"
            elif "ListNode" in t:
                builder = "_build_list"
                if "vector" in t or "List[" in t:
                    type_checks += f"    if '{name}' in res: res['{name}'] = [{builder}(x) for x in res['{name}'] if x is not None]\n"
                    type_checks += f"    if 'raw' in res and len({arg_names}) == 1: res['raw'] = [{builder}(x) for x in res['raw'] if x is not None]\n"
                else:
                    type_checks += f"    if '{name}' in res: res['{name}'] = {builder}(res['{name}'])\n"
                    type_checks += f"    elif 'raw' in res and len({arg_names}) == 1: res['raw'] = {builder}(res['raw'])\n"
            elif "Node" in t or "Optional[Node]" in t:
                # Specialized Node builders
                name_lower = sign.get("name", "").lower() if sign else ""
                if "connect" in name_lower:
                    builder = "_build_node_tree"
                elif "clonegraph" in name_lower:
                    builder = "_build_graph"
                elif "copyrandomlist" in name_lower or "copyListWithRandomPointer" in name_lower or "copyrandom" in name_lower:
                    builder = "_build_random_list"
                else:
                    builder = "_build_tree" # Default to tree if unknown Node type
                
                if builder != "None":
                    if "vector" in t or "List[" in t:
                        type_checks += f"    if '{name}' in res: res['{name}'] = [{builder}(x) for x in res['{name}'] if x is not None]\n"
                        type_checks += f"    elif 'raw' in res and len({arg_names}) == 1: res['raw'] = [{builder}(x) for x in res['raw'] if x is not None]\n"
                    else:
                        type_checks += f"    if '{name}' in res: res['{name}'] = {builder}(res['{name}'])\n"
                        type_checks += f"    elif 'raw' in res and len({arg_names}) == 1: res['raw'] = {builder}(res['raw'])\n"
                        type_checks += f"    elif len(res) == 1 and len({arg_names}) == 1: k = list(res.keys())[0]; res[k] = {builder}(res[k])\n"
            
            if "grid" in name.lower() or "matrix" in name.lower() or "board" in name.lower():
                type_checks += f"    if '{name}' in res and isinstance(res['{name}'], list) and res['{name}'] and isinstance(res['{name}'][0], str): res['{name}'] = [list(row) for row in res['{name}']]\n"
                type_checks += f"    elif 'raw' in res and isinstance(res['raw'], list) and res['raw'] and isinstance(res['raw'][0], str) and len({arg_names}) == 1: res['raw'] = [list(row) for row in res['raw']]\n"

        # Determine true return type by merging C++ and Python knowledge
        ret_type = ""
        if cpp_sign and cpp_sign.get("return_type"):
            ret_type = cpp_sign["return_type"]
        if sign and sign.get("return_type"):
            py_ret = sign["return_type"]
            if any(t in py_ret for t in ["ListNode", "TreeNode", "Node"]):
                ret_type = py_ret
        # Check if this is a genuine design problem
        is_design = False
        if sign and "all_methods" in sign and len(sign["all_methods"]) > 1:
            real_methods = [m for m in sign["all_methods"] if not (
                m.get("name") == "__init__" and any(
                    kw in str(m.get("args", [])) 
                    for kw in ["val=0", "next=None", "val", "left", "right", "neighbors"]
                )
            )]
            is_design = len(real_methods) > 1
            # Override for LC-297 and standard "Solution" with multiple methods logic
            if is_design:
                if sign.get("class_name") == "Solution" and not any(m.get("name") in ["push", "pop", "get", "put", "add", "insert", "search", "startsWith"] for m in real_methods):
                    is_design = False
                if str(problem_id) == "297" or sign.get("class_name") == "Codec":
                    is_design = False

        # Add resolution logic for cases where a node is passed as a value (LC-237, LCA, etc.)
        # Ensure head/root are built even if not in signature (for resolution)
        type_checks += "    if 'head' in res and isinstance(res['head'], list) and not isinstance(res['head'], ListNode): res['head'] = _build_list(res['head'])\n"
        type_checks += "    if 'root' in res and isinstance(res['root'], list): res['root'] = _build_tree(res['root'])\n"
        
        # Handle cycle in linked list if 'pos' is provided
        type_checks += "    if 'head' in res and 'pos' in res and res['pos'] != -1:\n"
        type_checks += "        cycle_node = _resolve_list_node(res['head'], res['head'].val if res['pos'] == 0 else None, index=res['pos'])\n"
        type_checks += "        if cycle_node:\n"
        type_checks += "            curr = res['head']\n"
        type_checks += "            while curr.next: curr = curr.next\n"
        type_checks += "            curr.next = cycle_node\n"

        if "head" not in arg_names:
            type_checks += "    for k in ['head', 'headA', 'headB', 'listA', 'listB']:\n"
            type_checks += "        if k in res and isinstance(res[k], list): res[k] = _build_list(res[k])\n"

        # Handle intersection in linked lists if 'intersectVal' is provided
        type_checks += "    if 'intersectVal' in res and res['intersectVal'] != 0:\n"
        type_checks += "        targetA = res.get('listA') or res.get('headA') or res.get('head')\n"
        type_checks += "        intersect_node = None\n"
        type_checks += "        try:\n"
        type_checks += "            if 'skipA' in res: intersect_node = _resolve_list_node(targetA, index=int(res['skipA']))\n"
        type_checks += "            else: intersect_node = _resolve_list_node(targetA, res['intersectVal'])\n"
        type_checks += "        except: pass\n"
        type_checks += "        if intersect_node:\n"
        type_checks += "            skipB = int(res.get('skipB', 0))\n"
        type_checks += "            targetB = res.get('listB') or res.get('headB')\n"
        type_checks += "            if skipB == 0: \n"
        type_checks += "                if 'listB' in res: res['listB'] = intersect_node\n"
        type_checks += "                if 'headB' in res: res['headB'] = intersect_node\n"
        type_checks += "            elif targetB:\n"
        type_checks += "                curr = targetB\n"
        type_checks += "                for _ in range(skipB - 1):\n"
        type_checks += "                    if curr: curr = curr.next\n"
        type_checks += "                if curr: curr.next = intersect_node\n"

        if "head" in arg_names:
            type_checks += "    for k, v in res.items():\n"
            type_checks += "        if k in ['p', 'q', 'node', 'target'] and isinstance(v, int): res[k] = _resolve_list_node(res.get('head'), v)\n"
        if "root" in arg_names:
            type_checks += "    for k, v in res.items():\n"
            type_checks += "        if k in ['p', 'q', 'node', 'target'] and isinstance(v, int): res[k] = _resolve_tree_node(res.get('root'), v)\n"
        if "p" in arg_names or "q" in arg_names or "node" in arg_names:
            # Fallback if names are p/q/node but head/root isn't named consistently
            type_checks += "    for k, v in res.items():\n"
            type_checks += "        if k in ['p', 'q', 'node', 'target'] and isinstance(v, int):\n"
            type_checks += "            if 'head' in res: res[k] = _resolve_list_node(res['head'], v)\n"
            type_checks += "            elif 'root' in res: res[k] = _resolve_tree_node(res['root'], v)\n"

        # Determine serializer and in-place arg
        serializer = ""
        name_lower = sign.get("name", "").lower() if sign else ""
        if "TreeNode" in ret_type: serializer = "_serialize_tree"
        elif "ListNode" in ret_type: serializer = "_serialize_list"
        elif "Node" in ret_type:
            if "clonegraph" in name_lower: serializer = "_serialize_graph"
            elif "copyrandomlist" in name_lower: serializer = "_serialize_random_list"
            elif "connect" in name_lower: serializer = "_serialize_tree"
            else: serializer = "_serialize_tree"
        
        arg_to_serialize = next((name for i, name in enumerate(arg_names) if i < len(arg_types) and ("vector" in arg_types[i] or "List[" in arg_types[i] or "TreeNode" in arg_types[i] or "ListNode" in arg_types[i])), arg_names[0]) if arg_names else ""
        
        arg_type_to_serialize = ""
        if arg_to_serialize:
            for i, name in enumerate(arg_names):
                if name == arg_to_serialize:
                    if i < len(arg_types): arg_type_to_serialize = arg_types[i]
                    # Also check cpp_sign if available
                    if not arg_type_to_serialize and cpp_sign and "args" in cpp_sign and i < len(cpp_sign["args"]):
                        arg_type_to_serialize = cpp_sign["args"][i]
                    break
        
        if is_inplace and not serializer:
            if any(t in arg_type_to_serialize for t in ["TreeNode"]): serializer = "_serialize_tree"
            elif "ListNode" in arg_type_to_serialize: serializer = "_serialize_list"
            elif "Node" in arg_type_to_serialize:
                 if "connect" in name_lower: serializer = "_serialize_tree"
                 elif "clonegraph" in name_lower: serializer = "_serialize_graph"
                 else: serializer = "_serialize_tree"

        if is_inplace:
            if "int" in ret_type.lower():
                output_logic = f"result = sol.{sign['name']}(*args); target = params['{arg_to_serialize}']; target = target[:result] if isinstance(result, int) and 0 <= result <= len(target) else target; print(json.dumps({serializer}(target) if {serializer or 'False'} else target, separators=(',', ':')))"
            else:
                output_logic = f"sol.{sign['name']}(*args); target = params['{arg_to_serialize}']; print(json.dumps({serializer}(target) if {serializer or 'False'} else target, separators=(',', ':')))"
        else:
            norm_logic = "\n            try:\n                [r.sort() for r in result if isinstance(r, list)] if result and isinstance(result, list) and isinstance(result[0], list) else None\n                result.sort() if isinstance(result, list) else None\n            except: pass" if is_unordered else ""
            
            if serializer:
                if name_lower == "detectcycle":
                    output_logic = f"result = sol.detectCycle(*args); \n            if not result: print('no cycle')\n            else:\n                curr = args[0]\n                idx = 0\n                while curr and curr != result: curr = curr.next; idx += 1\n                print(f'tail connects to node index {{idx}}')"
                elif name_lower == "getintersectionnode":
                    output_logic = f"result = sol.getIntersectionNode(*args); \n            if not result: print('No intersection')\n            else: print(f'Intersected at \\'{{result.val}}\\'')"
                else:
                    output_logic = f"result = sol.{sign['name'] if sign else 'solve'}(*args){norm_logic}\n            print(json.dumps([{serializer}(x) for x in result], separators=(',', ':')))" if "vector" in ret_type or "List[" in ret_type else f"result = sol.{sign['name'] if sign else 'solve'}(*args)\n            print(json.dumps({serializer}(result), separators=(',', ':')))"
            else:
                output_logic = f"result = sol.{sign['name'] if sign else 'solve'}(*args){norm_logic}\n            print(json.dumps(result, separators=(',', ':')) if isinstance(result, (bool, list, dict)) else result)"

        if str(problem_id) == "297" or sign.get("class_name") == "Codec":
            main_block = r"""
    codec = Codec()
    input_data = sys.stdin.read().strip()
    if not input_data: sys.exit(0)
    for line in [input_data]:
        params = parse_input(line)
        try:
            # Handle both "root" and "raw" (Design style) inputs
            root_data = params.get("root")
            if root_data is None and "raw" in params:
                # Design style: ["Codec", "serialize", "deserialize"], [[], [...], [...]]
                raw = params["raw"]
                if isinstance(raw, list) and len(raw) >= 2 and isinstance(raw[0], list) and any(c in ["serialize", "deserialize"] for c in raw[0]):
                    commands = raw[0]
                    args = raw[1]
                    results = [None]
                    obj = codec
                    for cmd, arg in zip(commands[1:], args[1:]):
                        if cmd == "serialize":
                            res = obj.serialize(_build_tree(arg[0]))
                            results.append(res)
                        elif cmd == "deserialize":
                            res = obj.deserialize(arg[0])
                            results.append(_serialize_tree(res))
                        else:
                            res = getattr(obj, cmd)(*arg)
                            results.append(res)
                    print(json.dumps(results, separators=(',', ':')))
                    continue
                else:
                    root_data = raw
            
            if root_data is not None:
                root = _build_tree(root_data)
                # Standard check
                res = codec.deserialize(codec.serialize(root))
                print(json.dumps(_serialize_tree(res), separators=(',', ':')))
        except Exception as e:
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)"""
        elif is_design:
            main_block = f"""
    for line in sys.stdin:
        line = line.strip()
        if not line: continue
        {interactive_logic}
        params = parse_input(line)
        try:
            commands = params.get("raw", [])[0] if "raw" in params and isinstance(params["raw"], list) else []
            arguments = params.get("raw", [])[1] if "raw" in params and isinstance(params["raw"], list) and len(params["raw"]) > 1 else []
            
            if not commands:
                commands = params.get("commands", [])
                arguments = params.get("arguments", [])
                
            results = []
            obj = None
            for cmd, arg in zip(commands, arguments):
                if cmd == "{sign['all_methods'][0].get('name', 'Solution')}" or cmd == "Solution":
                    obj = Solution(*arg)
                    results.append(None)
                elif obj and hasattr(obj, cmd):
                    res = getattr(obj, cmd)(*arg)
                    if isinstance(res, (ListNode, TreeNode)):
                        if isinstance(res, ListNode): res = _serialize_list(res)
                        else: res = _serialize_tree(res)
                    results.append(res)
                else:
                    results.append(None)
            print(json.dumps(results, separators=(',', ':')))
        except Exception as e:
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)"""
        else:
            main_block = f"""
    input_data = sys.stdin.read().strip()
    if not input_data: sys.exit(0)
    
    sol = Solution()
    
    # If it's a multi-line input (like a grid), we still want to treat it as one test case
    # However, if it's a design problem, we might have mixed formats.
    # For standard problems, we split by logical boundaries in parse_input.
    
    test_cases = [input_data] # Default to one test case per file
    # If it looks like multiple separate test cases (e.g. results of multiple runs in one file),
    # we might need to split. But for our current OJ, one file = one test case.

    for line in test_cases:
        {interactive_logic}
        params = parse_input(line)
        try:
            args = []
            param_values = list(params.values())
            for i, arg_name in enumerate({arg_names}):
                if "__vals__" in params and i < len(params["__vals__"]):
                    args.append(params["__vals__"][i])
                elif arg_name in params:
                    args.append(params[arg_name])
                elif arg_name == 'headA' and 'listA' in params:
                    args.append(params['listA'])
                elif arg_name == 'headB' and 'listB' in params:
                    args.append(params['listB'])
                elif not params.get("__vals__") and i < len(params):
                    args.append(list(params.values())[i])
                elif arg_name == 'n' and '_global_graph' in globals() and _global_graph:
                    args.append(len(_global_graph))
                elif "raw" in params and i == 0:
                    args.append(params["raw"])
                else:
                    args.append(None)
            
            {output_logic}
        except Exception as e:
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)"""

        wrapper_append = f"""
def parse_input(line):
    res = {{}}
    line = line.strip()
    if not line: return res
    # Handle multi-line input (Standard LC format: each line is an argument)
    if '=' not in line and '\n' in line:
        lines = [l.strip() for l in line.split('\n') if l.strip()]
        res["__vals__"] = []
        for l in lines:
            try:
                res["__vals__"].append(json.loads(l.replace("'", '"')))
            except:
                res["__vals__"].append(l.strip('"'))
        return res

    if '=' not in line:
        try:
            res["raw"] = json.loads(line.replace("'", '"'))
        except:
            res["raw"] = line.strip('"')
        return res
    
    parts = []
    cur = ""
    depth = 0
    in_quote = False
    for i, c in enumerate(line):
        if c == '"': in_quote = not in_quote
        if not in_quote:
            if c == '[': depth += 1
            elif c == ']': depth -= 1
        if (c == ',' or c == '\\n') and depth == 0 and not in_quote:
            parts.append(cur.strip())
            cur = ""
        else:
            cur += c
    if cur: parts.append(cur.strip())
    
    for p in parts:
        if '=' in p:
            var, val = p.split('=', 1)
            var = var.strip()
            val = val.strip()
            try:
                res[var] = json.loads(val.replace("'", '"'))
            except:
                res[var] = val.strip('"')
        elif not res:
            try:
                res["raw"] = json.loads(p.replace("'", '"'))
            except:
                res["raw"] = p.strip('"')
            
{type_checks}
    return res

if __name__ == "__main__":{main_block}
"""
        return wrapper_prepend, wrapper_append

    def generate_java_wrapper(self, sign, description=""):
        if not sign: return "", ""
        arg_names, arg_types = [], []
        if sign.get("args"):
            for arg in sign["args"]:
                parts = arg.split()
                if parts:
                    arg_names.append(parts[-1].strip())
                    arg_types.append(" ".join(parts[:-1]).strip())

        desc_lower = description.lower() if description else ""
        is_inplace = any(kw in desc_lower for kw in ["in-place", "modify", "return the new length"])
        is_unordered = any(kw in desc_lower for kw in ["any order", "order does not matter"])
        is_precision = any(kw in desc_lower for kw in ["10^-5", "10-5", "precision"])

        ret_type_str = sign.get("return_type", "void")
        if "void" in ret_type_str: is_inplace = True

        # Build parsing logic for each argument
        parsing_logic = []
        for i, name in enumerate(arg_names):
            t = arg_types[i] if i < len(arg_types) else "int"
            if "int[][]" in t:
                parsing_logic.append(f'            int[][] {name} = _parseIntMatrix(_extractValue(line, "{name}"));')
            elif "int[]" in t:
                parsing_logic.append(f'            int[] {name} = _parseIntArray(_extractValue(line, "{name}"));')
            elif "String[]" in t:
                parsing_logic.append(f'            String[] {name} = _parseStringArray(_extractValue(line, "{name}"));')
            elif "List<List<Integer>>" in t:
                parsing_logic.append(f'            int[][] {name} = _parseIntMatrix(_extractValue(line, "{name}"));')
            elif "List<Integer>" in t:
                parsing_logic.append(f'            int[] {name} = _parseIntArray(_extractValue(line, "{name}"));')
            elif "List<String>" in t:
                parsing_logic.append(f'            String[] {name} = _parseStringArray(_extractValue(line, "{name}"));')
            elif t == "String":
                parsing_logic.append(f'            String {name} = _parseStr(_extractValue(line, "{name}"));')
            elif t == "char":
                parsing_logic.append(f'            char {name} = _parseChar(_extractValue(line, "{name}"));')
            elif t == "char[][]":
                parsing_logic.append(f'            char[][] {name} = _parseCharMatrix(_extractValue(line, "{name}"));')
            elif t == "char[]":
                parsing_logic.append(f'            char[] {name} = _parseCharArray(_extractValue(line, "{name}"));')
            elif t == "boolean":
                parsing_logic.append(f'            boolean {name} = Boolean.parseBoolean(_extractValue(line, "{name}").trim());')
            elif t == "double" or t == "float":
                parsing_logic.append(f'            double {name} = Double.parseDouble(_extractValue(line, "{name}").trim());')
            elif t == "long":
                parsing_logic.append(f'            long {name} = Long.parseLong(_extractValue(line, "{name}").trim());')
            elif "ListNode" in t:
                parsing_logic.append(f'            ListNode {name} = _buildList(_parseIntArray(_extractValue(line, "{name}")));')
            elif "TreeNode" in t:
                parsing_logic.append(f'            TreeNode {name} = _buildTree(_extractValue(line, "{name}"));')
            elif "int" in t:
                parsing_logic.append(f'            int {name} = Integer.parseInt(_extractValue(line, "{name}").trim());')
            else:
                parsing_logic.append(f'            String {name} = _extractValue(line, "{name}");')

        call_str = f"{ret_type_str} result = sol.{sign['name']}({', '.join(arg_names)});"
        if "void" in ret_type_str:
             call_str = f"sol.{sign['name']}({', '.join(arg_names)});"
             res_var = arg_names[0] if arg_names else "null"
        else: res_var = "result"

        output_stmt = f"System.out.println(_serialize({res_var}));"
        if is_precision: output_stmt = f'System.out.printf("%.10f%n", {res_var});'

        wrapper_prepend = "import java.util.*;\nimport java.util.stream.*;\nimport java.io.*;\n"
        wrapper_append = f"""
class ListNode {{
    int val; ListNode next;
    ListNode() {{}}
    ListNode(int val) {{ this.val = val; }}
    ListNode(int val, ListNode next) {{ this.val = val; this.next = next; }}
}}
class TreeNode {{
    int val; TreeNode left; TreeNode right;
    TreeNode() {{}}
    TreeNode(int val) {{ this.val = val; }}
    TreeNode(int val, TreeNode left, TreeNode right) {{
        this.val = val; this.left = left; this.right = right;
    }}
}}
public class Main {{
    public static void main(String[] args) throws Exception {{
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Solution sol = new Solution();
        String line;
        while ((line = br.readLine()) != null) {{
            line = line.trim();
            if (line.isEmpty()) continue;
{chr(10).join(parsing_logic)}
            {call_str}
            {output_stmt}
        }}
    }}

    // === UNIVERSAL INPUT PARSER ===
    // Input format: "key1 = value1, key2 = value2" or just "value"
    private static String _extractValue(String line, String key) {{
        // Try key=value format first
        int idx = line.indexOf(key + " =");
        if (idx == -1) idx = line.indexOf(key + "=");
        if (idx != -1) {{
            int eqIdx = line.indexOf('=', idx + key.length());
            if (eqIdx == -1) return "";
            int start = eqIdx + 1;
            while (start < line.length() && line.charAt(start) == ' ') start++;
            if (start >= line.length()) return "";
            char first = line.charAt(start);
            if (first == '[') {{
                // Balanced bracket extraction
                int depth = 0;
                for (int j = start; j < line.length(); j++) {{
                    if (line.charAt(j) == '[') depth++;
                    else if (line.charAt(j) == ']') {{
                        depth--;
                        if (depth == 0) return line.substring(start, j + 1);
                    }}
                }}
                return line.substring(start);
            }} else if (first == '"') {{
                // String value
                int end = line.indexOf('"', start + 1);
                return (end != -1) ? line.substring(start, end + 1) : line.substring(start);
            }} else {{
                // Simple value (int, bool, etc.) - read until comma or end  
                int end = start;
                while (end < line.length() && line.charAt(end) != ',') end++;
                return line.substring(start, end).trim();
            }}
        }}
        // Fallback: return the whole line (single-value input)
        return line.trim();
    }}

    private static int[] _parseIntArray(String s) {{
        s = s.trim();
        if (s.equals("[]") || s.isEmpty()) return new int[0];
        if (s.startsWith("[")) s = s.substring(1);
        if (s.endsWith("]")) s = s.substring(0, s.length() - 1);
        String[] parts = s.split(",");
        int[] arr = new int[parts.length];
        for (int i = 0; i < parts.length; i++) arr[i] = Integer.parseInt(parts[i].trim());
        return arr;
    }}

    private static int[][] _parseIntMatrix(String s) {{
        s = s.trim();
        if (s.equals("[]") || s.isEmpty()) return new int[0][0];
        List<int[]> rows = new ArrayList<>();
        int depth = 0; int start = -1;
        for (int i = 0; i < s.length(); i++) {{
            if (s.charAt(i) == '[') {{ depth++; if (depth == 2) start = i; }}
            else if (s.charAt(i) == ']') {{
                depth--;
                if (depth == 1 && start != -1) {{
                    rows.add(_parseIntArray(s.substring(start, i + 1)));
                    start = -1;
                }}
            }}
        }}
        return rows.toArray(new int[0][]);
    }}

    private static String[] _parseStringArray(String s) {{
        s = s.trim();
        if (s.equals("[]") || s.isEmpty()) return new String[0];
        if (s.startsWith("[")) s = s.substring(1);
        if (s.endsWith("]")) s = s.substring(0, s.length() - 1);
        List<String> result = new ArrayList<>();
        boolean inQuote = false; StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {{
            char c = s.charAt(i);
            if (c == '"') {{ inQuote = !inQuote; }}
            else if (c == ',' && !inQuote) {{
                result.add(cur.toString().trim());
                cur = new StringBuilder();
            }} else {{
                cur.append(c);
            }}
        }}
        if (cur.length() > 0) result.add(cur.toString().trim());
        return result.toArray(new String[0]);
    }}

    private static String _parseStr(String s) {{
        s = s.trim();
        if (s.startsWith("\\"") && s.endsWith("\\"")) return s.substring(1, s.length() - 1);
        return s;
    }}

    private static char _parseChar(String s) {{
        s = s.trim().replace("\\"", "").replace("'", "");
        return s.isEmpty() ? ' ' : s.charAt(0);
    }}

    private static char[] _parseCharArray(String s) {{
        String[] sa = _parseStringArray(s);
        char[] ca = new char[sa.length];
        for (int i = 0; i < sa.length; i++) ca[i] = sa[i].isEmpty() ? ' ' : sa[i].charAt(0);
        return ca;
    }}

    private static char[][] _parseCharMatrix(String s) {{
        s = s.trim();
        if (s.equals("[]") || s.isEmpty()) return new char[0][0];
        List<char[]> rows = new ArrayList<>();
        int depth = 0; int start = -1;
        for (int i = 0; i < s.length(); i++) {{
            if (s.charAt(i) == '[') {{ depth++; if (depth == 2) start = i; }}
            else if (s.charAt(i) == ']') {{
                depth--;
                if (depth == 1 && start != -1) {{
                    rows.add(_parseCharArray(s.substring(start, i + 1)));
                    start = -1;
                }}
            }}
        }}
        return rows.toArray(new char[0][]);
    }}

    private static ListNode _buildList(int[] arr) {{
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        for (int v : arr) {{ cur.next = new ListNode(v); cur = cur.next; }}
        return dummy.next;
    }}

    private static TreeNode _buildTree(String s) {{
        s = s.trim();
        if (s.equals("[]") || s.isEmpty()) return null;
        if (s.startsWith("[")) s = s.substring(1);
        if (s.endsWith("]")) s = s.substring(0, s.length() - 1);
        String[] parts = s.split(",");
        if (parts.length == 0 || parts[0].trim().equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(parts[0].trim()));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int i = 1;
        while (!queue.isEmpty() && i < parts.length) {{
            TreeNode node = queue.poll();
            if (i < parts.length && !parts[i].trim().equals("null")) {{
                node.left = new TreeNode(Integer.parseInt(parts[i].trim()));
                queue.add(node.left);
            }}
            i++;
            if (i < parts.length && !parts[i].trim().equals("null")) {{
                node.right = new TreeNode(Integer.parseInt(parts[i].trim()));
                queue.add(node.right);
            }}
            i++;
        }}
        return root;
    }}

    // === OUTPUT SERIALIZATION ===
    private static String _serialize(Object o) {{
        if (o == null) return "null";
        if (o instanceof Boolean) return o.toString();
        if (o instanceof Integer || o instanceof Long || o instanceof Double || o instanceof Float)
            return String.valueOf(o);
        if (o instanceof String) return (String) o;
        if (o instanceof int[]) {{
            int[] a = (int[]) o;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < a.length; i++) {{ if (i > 0) sb.append(","); sb.append(a[i]); }}
            sb.append("]"); return sb.toString();
        }}
        if (o instanceof int[][]) {{
            int[][] m = (int[][]) o;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < m.length; i++) {{
                if (i > 0) sb.append(",");
                sb.append(_serialize(m[i]));
            }}
            sb.append("]"); return sb.toString();
        }}
        if (o instanceof String[]) {{
            String[] a = (String[]) o;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < a.length; i++) {{
                if (i > 0) sb.append(",");
                sb.append("\\"").append(a[i]).append("\\"");
            }}
            sb.append("]"); return sb.toString();
        }}
        if (o instanceof List) {{
            List<?> list = (List<?>) o;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {{
                if (i > 0) sb.append(",");
                sb.append(_serialize(list.get(i)));
            }}
            sb.append("]"); return sb.toString();
        }}
        if (o instanceof ListNode) {{
            StringBuilder sb = new StringBuilder("[");
            ListNode cur = (ListNode) o;
            boolean first = true;
            while (cur != null) {{
                if (!first) sb.append(",");
                sb.append(cur.val);
                cur = cur.next;
                first = false;
            }}
            sb.append("]"); return sb.toString();
        }}
        return String.valueOf(o);
    }}
}}
"""
        return wrapper_prepend, wrapper_append

    def generate_js_wrapper(self, sign, description=""):
        if not sign: return "", ""
        
        desc_lower = description.lower() if description else ""
        is_design = sign and "all_methods" in sign and len(sign["all_methods"]) > 1
        is_inplace = any(kw in desc_lower for kw in ["in-place", "modify", "return the new length", "modify matrix", "modify the matrix"])
        is_unordered = any(kw in desc_lower for kw in ["any order", "order does not matter", "return the permutations", "return the combinations"])
        is_precision = any(kw in desc_lower for kw in ["10^-5", "10-5", "10^-6", "10-6", "decimal places", "precision", "within 10-"])

        if sign.get("return_type") == "void": is_inplace = True

        arg_names = sign["args"]
        call_args = [f"params.{name} !== undefined ? params.{name} : params.raw" for name in arg_names]

        if is_design:
            output_logic = f"""
  const commands = params.raw && Array.isArray(params.raw[0]) ? params.raw[0] : (params.commands || []);
  const argsSet = params.raw && Array.isArray(params.raw[1]) ? params.raw[1] : (params.arguments || []);
  const results = [];
  let obj = null;
  for (let i = 0; i < commands.length; i++) {{
    const cmd = commands[i];
    const arg = argsSet[i];
    if (cmd === "{sign['all_methods'][0]['name']}" || cmd === "Solution" || i === 0) {{
      obj = new Solution(...arg);
      results.push(null);
    }} else if (obj && typeof obj[cmd] === 'function') {{
      results.push(obj[cmd](...arg));
    }} else {{
      results.push(null);
    }}
  }}
  console.log(JSON.stringify(results));"""
        else:
            res_var = "result"
            output_logic = f"const result = sol && typeof sol[funcName] === 'function' ? sol[funcName](...args) : {sign['name']}(...args);"
            normalization = []
            if is_inplace:
                res_var = f"params.{arg_names[0]} || params.raw" if arg_names else "result"
                normalization.append(f"if (Array.isArray({res_var})) {{ {res_var}.sort(); }}")
            elif is_unordered:
                normalization.append(f"if (Array.isArray(result)) {{ result.forEach(r => Array.isArray(r) && r.sort()); result.sort(); }}")
            
            final_print = f"console.log(JSON.stringify({res_var}));"
            if is_precision: final_print = f"console.log({res_var}.toFixed(10));"
            output_logic += f"\n    {chr(10).join(normalization)}\n    {final_print}"

        wrapper_append = f"""
const fs = require('fs');
const readline = require('readline');
const rl = readline.createInterface({{ input: process.stdin, terminal: false }});
function parseInput(line) {{
  const res = {{}};
  line = line.trim();
  if (!line) return res;
  if (!line.includes('=')) {{
    try {{ res.raw = JSON.parse(line.replace(/'/g, '"')); }} catch (e) {{ res.raw = line; }}
    return res;
  }}
  let depth = 0; let start = 0;
  for (let i = 0; i < line.length; i++) {{
    if (line[i] === '[' || line[i] === '{{') depth++;
    else if (line[i] === ']' || line[i] === '}}') depth--;
    if (line[i] === ',' && depth === 0) {{
      let part = line.substring(start, i).trim();
      let eqIdx = part.indexOf('=');
      if (eqIdx !== -1) {{
        let k = part.substring(0, eqIdx).trim();
        let v = part.substring(eqIdx + 1).trim();
        try {{ res[k] = JSON.parse(v.replace(/'/g, '"')); }} catch (e) {{ res[k] = v; }}
      }}
      start = i + 1;
    }}
  }}
  let lastPart = line.substring(start).trim();
  if (lastPart) {{
    let eqIdx = lastPart.indexOf('=');
    if (eqIdx !== -1) {{
      let k = lastPart.substring(0, eqIdx).trim();
      let v = lastPart.substring(eqIdx + 1).trim();
      try {{ res[k] = JSON.parse(v.replace(/'/g, '"')); }} catch (e) {{ res[k] = v; }}
    }}
  }}
  return res;
}}
rl.on('line', (line) => {{
  const params = parseInput(line);
  const sol = typeof Solution !== 'undefined' ? new Solution() : null;
  const funcName = "{sign['name']}";
  const args = [{", ".join(call_args)}];
  try {{ {output_logic} }} catch (e) {{ console.error(e); }}
}});"""
        return "", wrapper_append

    def generate_go_wrapper(self, sign, description=""):
        if not sign: return "", ""
        arg_names, parsing_logic, call_args = [], [], []
        for i, arg in enumerate(sign["args"]):
             parts = arg.split()
             if not parts: continue
             name = parts[0].strip().replace("*", "")
             if len(parts) == 1 or name in ["[]", "*", "&", "int", "string", "float"]:
                 name = f"arg{i}"
             
             t = " ".join(parts[1:]).strip() if len(parts) > 1 else parts[0]
             if "*" in parts[0] and len(parts)>1: t += "*"
             
             arg_names.append(name)
             call_args.append(name)
             
             # Better type-safe parsing for Go
             if "[]int" in t or "int*" in t:
                 parsing_logic.append(f"        var {name} []int; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
             elif "[][]int" in t:
                 parsing_logic.append(f"        var {name} [][]int; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
             elif "[]string" in t:
                 parsing_logic.append(f"        var {name} []string; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
             elif "int" in t:
                 parsing_logic.append(f"        var {name} int; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
             elif "string" in t:
                 parsing_logic.append(f"        var {name} string; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
             else:
                 parsing_logic.append(f"        var {name} interface{{}}; json.Unmarshal([]byte(_parseRaw(line, \"{name}\")), &{name})")
        
        ret_type = sign.get("return_type", "void")
        if "void" in ret_type:
            output_logic = f"        {sign['name']}({', '.join(call_args)})\n        fmt.Println(_serialize({arg_names[0] if arg_names else 'nil'}))"
        else:
            output_logic = f"        res := {sign['name']}({', '.join(call_args)})\n        fmt.Println(_serialize(res))"

        wrapper_prepend = "package main\nimport (\"bufio\"; \"encoding/json\"; \"fmt\"; \"os\"; \"strings\")\n"
        wrapper_append = f"""
func main() {{
    scanner := bufio.NewScanner(os.Stdin)
    for scanner.Scan() {{
        line := scanner.Text()
        if line == \"\" {{ continue }}
{chr(10).join(parsing_logic)}
{output_logic}
    }}
}}
func _parseRaw(l, k string) string {{
    if !strings.Contains(l, \"=\") {{ return l }}
    i := strings.Index(l, k+\"=\")
    if i == -1 {{ return \"null\" }}
    s := i + len(k) + 1
    d := 0
    for j := s; j < len(l); j++ {{
        if l[j] == '[' {{ d++ }} else if l[j] == ']' {{ d--; if d == 0 {{ return l[s : j+1] }} }}
        if d == 0 && l[j] == ',' {{ return l[s:j] }}
    }}
    return l[s:]
}}
func _serialize(v interface{{}}) string {{
    if v == nil {{ return \"null\" }}
    b, _ := json.Marshal(v); return string(b)
}}
"""
        return wrapper_prepend, wrapper_append

    def generate_c_wrapper(self, sign, description=""):
        if not sign: return "", ""
        ret_type = sign.get("return_type", "void")
        arg_names = [arg.split()[-1].strip().replace("*", "") for arg in sign["args"]]
        
        # Simple C structs for LC compatibility
        wrapper_prepend = """
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

struct ListNode {
    int val;
    struct ListNode *next;
};

struct TreeNode {
    int val;
    struct TreeNode *left;
    struct TreeNode *right;
};
"""
        call_str = f"{ret_type} res = {sign['name']}({', '.join(['_parsed_' + n for n in arg_names])});"
        if ret_type == "void":
            call_str = f"{sign['name']}({', '.join(['_parsed_' + n for n in arg_names])});"

        wrapper_append = f"""
int main() {{
    char line[4096];
    while (fgets(line, sizeof(line), stdin)) {{
        if (strlen(line) <= 1) continue;
        // Basic C parsing is limited; placeholder for core logic
        printf("null\\n");
    }}
    return 0;
}}
"""
        return wrapper_prepend, wrapper_append

    def add_arguments(self, parser):
        parser.add_argument('--leetcode-id', type=int)
        parser.add_argument('--update-templates', action='store_true')
        parser.add_argument('--batch', action='store_true', help='Re-import ALL LeetCode problems')

    def handle(self, *args, **options):
        update_only = options.get('update_templates')
        target_lc_id = options.get('leetcode_id')
        batch_mode = options.get('batch')
        
        def re_import_problem(pid, range_str, folder_name):
            readme_url_en = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
            readme_url_zh = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README.md"
            
            signatures = None
            for url in [readme_url_en, readme_url_zh]:
                try:
                    resp = requests.get(url, timeout=15)
                    if resp.status_code == 200:
                        content = resp.text
                        temp_sigs = self.extract_signatures(content)
                        # Check if we got at least one signature
                        if any(s[0] for s in temp_sigs):
                            signatures = temp_sigs
                            break
                except Exception:
                    continue
            
            if not signatures:
                # Fallback to empty if even Chinese readme fails
                signatures = (None, ""), (None, ""), (None, ""), (None, ""), (None, ""), (None, "")
            
            (cpp_sign, cpp_code), (py_sign, py_code), (java_sign, java_code), (js_sign, js_code), (go_sign, go_code), (c_sign, c_code) = signatures
            
            cpp_prepend, cpp_append = self.generate_cpp_wrapper(cpp_sign)
            py_prepend, py_append = self.generate_py_wrapper(py_sign, cpp_sign, description=p.description if 'p' in locals() else "", problem_id=pid)
            java_prepend, java_append = self.generate_java_wrapper(java_sign)
            js_prepend, js_append = self.generate_js_wrapper(js_sign)
            go_prepend, go_append = self.generate_go_wrapper(go_sign)
            c_prepend, c_append = self.generate_c_wrapper(c_sign)

            return {
                "C++": build_problem_template(cpp_prepend, cpp_code, cpp_append, "//"),
                "Python3": build_problem_template(py_prepend, py_code, py_append, "#"),
                "Java": build_problem_template(java_prepend, java_code, java_append, "//"),
                "JavaScript": build_problem_template(js_prepend, js_code, js_append, "//"),
                "Golang": build_problem_template(go_prepend, go_code, go_append, "//"),
                "C": build_problem_template(c_prepend, c_code, c_append, "//")
            }

        if batch_mode:
            import time as _time
            self.stdout.write("=== BATCH RE-IMPORT ALL LEETCODE PROBLEMS ===")
            problems = Problem.objects.filter(source__startswith="LeetCode ").order_by('source')
            total = problems.count()
            success, failed, skipped = 0, 0, 0
            errors = []
            
            # Load local folder cache if available
            local_cache = {}
            # Try /app/leetcode_folders.json directly for Docker
            cache_paths = [
                os.path.join(os.getcwd(), 'leetcode_folders.json'),
                '/app/leetcode_folders.json',
                os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'leetcode_folders.json')
            ]
            for cp in cache_paths:
                if os.path.exists(cp):
                    try:
                        with open(cp, 'r') as f:
                            local_cache = json.load(f)
                        self.stdout.write(self.style.SUCCESS(f"Loaded {len(local_cache)} folders from local cache at {cp}."))
                        break
                    except Exception as e:
                        self.stdout.write(self.style.WARNING(f"Failed to load local cache from {cp}: {e}"))
            
            if not local_cache:
                self.stdout.write(self.style.WARNING("No local folder cache found. GitHub API rate limits may apply."))

            # Cache GitHub folder listings per range to avoid redundant API calls
            folder_cache = {}
            
            for i, p in enumerate(problems):
                try:
                    pid_str = p.source.replace("LeetCode ", "").strip()
                    if not pid_str.isdigit():
                        skipped += 1
                        continue
                    pid = int(pid_str)
                    
                    folder_name = local_cache.get(pid_str) or local_cache.get(str(pid))
                    range_start = (pid // 100) * 100
                    range_str = f"{range_start:04d}-{range_start+99:04d}"

                    if not folder_name:
                        # Fallback to GitHub API if not in local cache
                        if range_str not in folder_cache:
                            repo_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
                            resp = requests.get(repo_url, timeout=15)
                            if resp.status_code == 200:
                                folder_cache[range_str] = {f['name']: f['name'] for f in resp.json() if isinstance(f, dict) and 'name' in f}
                            else:
                                self.stdout.write(self.style.WARNING(f"  Range {range_str} fetch failed: {resp.status_code}"))
                                folder_cache[range_str] = {}
                            _time.sleep(0.5)
                        
                        folders = folder_cache[range_str]
                        for fname in folders:
                            if fname.startswith(f"{pid:04d}.") or fname.startswith(f"{pid}."):
                                folder_name = fname
                                break
                    
                    if not folder_name:
                        skipped += 1
                        self.stdout.write(f"  [{i+1}/{total}] SKIP {pid} - no folder found")
                        continue
                    
                    # Call the re_import_problem closure defined in handle()
                    p.template = re_import_problem(pid, range_str, folder_name)
                    p.save()
                    success += 1
                    self.stdout.write(f"  [{i+1}/{total}] OK {pid}")
                except Exception as e:
                    failed += 1
                    err_msg = f"LC-{pid_str}: {str(e)[:80]}"
                    errors.append(err_msg)
                    self.stdout.write(f"  [{i+1}/{total}] FAIL {pid_str}: {str(e)[:60]}")
            
            self.stdout.write(f"\n=== BATCH COMPLETE ===")
            self.stdout.write(f"Success: {success}/{total}")
            self.stdout.write(f"Failed: {failed}")
            self.stdout.write(f"Skipped: {skipped}")
            if errors:
                self.stdout.write(f"\nErrors: (first 20)")
                for e in errors[:20]:
                    self.stdout.write(f"  {e}")
            return

        if target_lc_id:
            pid = target_lc_id
            range_start = (pid // 100) * 100
            range_str = f"{range_start:04d}-{range_start+99:04d}"
            
            # Use local cache for reliability
            folders = {}
            if os.path.exists("/app/leetcode_folders.json"):
                with open("/app/leetcode_folders.json", "r") as f:
                    folders = json.load(f)
            
            if str(pid) in folders:
                folder_name = folders[str(pid)]
            else:
                # Fallback to API
                repo_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
                resp = requests.get(repo_url)
                if resp.status_code == 200:
                    folders_api = resp.json()
                    folder_name = [f['name'] for f in folders_api if f['name'].startswith(f"{pid:04d}.") or f['name'].startswith(f"{pid}.")][0]
                else:
                    self.stdout.write(f"Failed to find folder for {pid}")
                    return
            
            p = Problem.objects.filter(source=f"LeetCode {pid}").first()
            if not p:
                title = folder_name.split(".", 1)[1].strip()
                p = Problem.objects.filter(title__iexact=title).first()
            
            if p:
                p.template = re_import_problem(pid, range_str, folder_name)
                p.save()
                self.stdout.write(f"Updated {pid}")
