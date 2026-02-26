import os
import re
import json
import hashlib
import requests
import html
from django.core.management.base import BaseCommand
from django.utils.timezone import now
from problem.models import Problem, ProblemRuleType
from problem.utils import build_problem_template
from account.models import User, AdminType
from utils.constants import Difficulty

LEETCODE_SPJ_CODE = r"""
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
    if (argc < 3) return 1;
    string user_out = readFile(argv[2]);
    string in_path = argv[1];
    string ans_path = in_path.substr(0, in_path.find_last_of('.')) + ".out";
    string ans_out = readFile(ans_path);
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

    // Whitespace and comma normalized string comparison
    auto normalize = [](string s) {
        string res;
        for (char c : s) {
            if (isspace(c) || c == ',' || c == '[' || c == ']' || c == '\"' || c == '\'' || c == '_') continue;
            res += c;
        }
        return res;
    };
    if (!normalize(user_out).empty() && normalize(user_out) == normalize(ans_out)) return 0;

    // Unordered Matrix comparison (for problems like Combination Sum, Permutations)
    auto mat_u = parseAsMatrix(user_out);
    auto mat_a = parseAsMatrix(ans_out);
    if (!mat_u.empty() && mat_u.size() == mat_a.size()) {
        for (auto &row : mat_u) sort(row.begin(), row.end());
        for (auto &row : mat_a) sort(row.begin(), row.end());
        sort(mat_u.begin(), mat_u.end());
        sort(mat_a.begin(), mat_a.end());
        if (mat_u == mat_a) return 0;
    }

    // Special check for problems with multiple valid answers (like LC-5 Palindromes)
    auto isPalindrome = [](string s) {
        if (s.empty()) return true;
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (s[l++] != s[r--]) return false;
        }
        return true;
    };
    if (isPalindrome(ans_out) && isPalindrome(user_out) && user_out.length() == ans_out.length()) return 0;

    return 1;
}
"""

class Command(BaseCommand):
    help = 'Import LeetCode problems from doocs/leetcode'

    def extract_signatures(self, content):
        cpp_sign = None
        py_sign = None
        
        # Extract C++ Signature - More robust regex
        cpp_match = re.search(r'```cpp\n.*?class\s+\w+\s*\{.*?public:\s+(.*?)\s+(\w+)\s*\((.*?)\)', content, re.DOTALL)
        if cpp_match:
            cpp_sign = {
                "return_type": cpp_match.group(1).strip(),
                "name": cpp_match.group(2).strip(),
                "args": [arg.strip() for arg in cpp_match.group(3).split(',') if arg.strip()]
            }
            
        # Extract Python Signature - Already improved earlier, but adding more robustness
        py_matches = re.finditer(r'def\s+(\w+)\s*\(\s*self\s*(?:,\s*(.*?))?\)\s*(?:->\s*(.*?))?\s*:', content, re.DOTALL)
        for match in py_matches:
            method_name = match.group(1).strip()
            if method_name == "__init__": continue
            
            raw_args = match.group(2).strip() if match.group(2) else ""
            args_list = []
            if raw_args:
                depth = 0
                current_arg = ""
                for char in raw_args:
                    if char == '[': depth += 1
                    elif char == ']': depth -= 1
                    if char == ',' and depth == 0:
                        args_list.append(current_arg.strip())
                        current_arg = ""
                    else:
                        current_arg += char
                if current_arg:
                    args_list.append(current_arg.strip())
            
            py_sign = {
                "name": method_name,
                "args": [arg for arg in args_list if arg and not arg.strip('*').startswith('self')],
                "return_type": match.group(3).strip() if match.group(3) else "Any"
            }
            break
            
        return cpp_sign, py_sign

    def generate_cpp_wrapper(self, sign, description=""):
        if not sign:
            return "", ""
            
        arg_names = [arg.split()[-1].strip().replace('&', '').replace('*', '') for arg in sign["args"]] if sign and sign.get("args") else []
        arg_types = []
        if sign and sign.get("args"):
            for arg in sign["args"]:
                parts = arg.split()
                if parts: arg_types.append(" ".join(parts[:-1]).replace('&', '').strip())

        parsing_logic = []
        call_args = []
        wrapper_prepend = ""
        
        # Check for in-place modification or specific return-by-input patterns
        is_inplace = False
        desc_lower = description.lower() if description else ""
        if any(kw in desc_lower for kw in ["in-place", "modify the input", "return the new length", "modify matrix", "modify the matrix", "modify the original matrix"]):
            is_inplace = True
        
        # If return type is void, it's almost certainly in-place
        if sign and sign.get("return_type") == "void":
            is_inplace = True
        
        # Detect if return-by-input is used (e.g. removeDuplicates returns int but modifies array)
        if sign and any(t in sign.get("return_type", "") for t in ["int", "long"]) and \
           any("vector" in arg for arg in arg_types):
             if any(kw in desc_lower for kw in ["in-place", "modify", "remove"]):
                 is_inplace = True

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
            # e.g., "vector<int>& nums" or "int target"
            parts = arg.split()
            if not parts: continue
            arg_type = " ".join(parts[:-1]).replace('&', '').strip()
            arg_name = parts[-1].strip()
            call_args.append(arg_name)
            
            if arg_type.startswith("vector<vector<"):
                inner_t = arg_type[14:-2]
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
                {arg_name} = _parseAsMatrix<{inner_t}>(content);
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
            elif "ListNode" in arg_type or "TreeNode" in arg_type:
                node_type = "ListNode" if "ListNode" in arg_type else "TreeNode"
                parsing_logic.append(f"""
        // Parse {arg_name}
        {arg_type} {arg_name};
        size_t {arg_name}_start = line.find("{arg_name}", search_pos);
        if ({arg_name}_start == string::npos) {arg_name}_start = search_pos;
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_start >= search_pos) {{
            // Find balanced bracket for the entire node/array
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
                {arg_name} = _parseValue<{arg_type}>(content);
                search_pos = {arg_name}_v_end + 1;
            }}
        }}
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
            elif "TreeNode*" in arg_type and "vector" not in arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        TreeNode* {arg_name} = nullptr;
        size_t {arg_name}_start = line.find("{arg_name}");
        if ({arg_name}_start == string::npos) {arg_name}_start = 0; // Fallback
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        size_t {arg_name}_v_end = line.find("]", {arg_name}_v_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_end != string::npos) {{
            string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
            {arg_name} = _buildTree(content);
        }}""")
            elif "ListNode*" in arg_type and "vector" not in arg_type:
                parsing_logic.append(f"""
        // Parse {arg_name}
        ListNode* {arg_name} = nullptr;
        size_t {arg_name}_start = line.find("{arg_name}");
        if ({arg_name}_start == string::npos) {arg_name}_start = 0; // Fallback
        size_t {arg_name}_v_start = line.find("[", {arg_name}_start);
        size_t {arg_name}_v_end = line.find("]", {arg_name}_v_start);
        if ({arg_name}_v_start != string::npos && {arg_name}_v_end != string::npos) {{
            string content = line.substr({arg_name}_v_start, {arg_name}_v_end - {arg_name}_v_start + 1);
            {arg_name} = _buildList(content);
        }}""")
            else:
                parsing_logic.append(f"        // Unknown type for {arg_name}: {arg_type}")

        # Output formatting
        ret_type = sign["return_type"]
        output_logic = ""
        call_str = f'auto result = sol.{sign["name"]}({", ".join(call_args)});'
        result_var = "result"
        
        if ret_type == "void":
            # Search for a mutable argument
            target_arg = ""
            target_type = ""
            for i, arg in enumerate(sign["args"]):
                if "&" in arg:
                    target_arg = arg_names[i]
                    target_type = arg_types[i]
                    break
            if not target_arg and arg_names:
                target_arg = arg_names[0]
                target_type = arg_types[0]

            if target_arg:
                call_str = f'sol.{sign["name"]}({", ".join(call_args)});'
                ret_type = target_type
                result_var = target_arg

        if is_inplace:
            if sign and sign.get("return_type") == "int":
                output_logic = f"""
        if (result >= 0 && result <= {arg_names[0]}.size()) {arg_names[0]}.erase({arg_names[0]}.begin() + result, {arg_names[0]}.end());
        cout << _serializeValue({arg_names[0]}) << endl;"""
            else:
                output_logic = f"cout << _serializeValue({arg_names[0]}) << endl;"
        elif "TreeNode" in ret_type:
            if "vector<" in ret_type:
                output_logic = f"cout << _serializeNodeArray({result_var}) << endl;"
            else:
                output_logic = f"cout << _serializeTreeNode({result_var}) << endl;"
        elif "ListNode" in ret_type:
            if "vector<" in ret_type:
                output_logic = f"cout << _serializeNodeArray({result_var}) << endl;"
            else:
                output_logic = f"cout << _serializeListNode({result_var}) << endl;"
        elif ret_type.startswith("vector<vector<"):
            output_logic = f"cout << _serializeMatrix({result_var}) << endl;"
        elif ret_type.startswith("vector<"):
            output_logic = f"cout << _serializeArray({result_var}) << endl;"
        else:
            output_logic = f"cout << _serializeValue({result_var}) << endl;"

        wrapper_append = f"""int main() {{
    string line;
    while (getline(cin, line)) {{
        if (line.empty()) continue;
        size_t search_pos = 0;
        {" ".join(parsing_logic).replace('line.find(', 'line.find(').replace('line.rfind(', 'line.rfind(')}
        
        Solution sol;
        {call_str}
        {output_logic}
    }}
    return 0;
}}"""
        return wrapper_prepend, wrapper_append

    def generate_py_wrapper(self, sign, cpp_sign=None, description=""):
        if not sign:
            return "", ""
        
        arg_names = [arg.split(':')[0].strip() for arg in sign["args"]] if sign else []
        if cpp_sign and cpp_sign.get("args"):
             arg_names = [arg.split()[-1].strip().replace('&', '').replace('*', '') for arg in cpp_sign["args"]]

        # Check for in-place modification
        is_inplace = False
        desc_lower = description.lower() if description else ""
        if any(kw in desc_lower for kw in ["in-place", "modify", "return the new length"]):
            # LeetCode Python3 usually represents this with return type int, void, or None
            ret_type_check = str(sign.get("return_type", "")) if sign else ""
            cpp_ret = str(cpp_sign.get("return_type", "")) if cpp_sign else ""
            if (ret_type_check in ["int", "void", "None", "List[None]", ""] or "void" in cpp_ret or "int" in cpp_ret) and arg_names:
                is_inplace = True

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
        wrapper_prepend = f"""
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

        output_logic = "print(json.dumps(result, separators=(',', ':')))"
        ret_type = ""
        if cpp_sign and cpp_sign.get("return_type"):
            ret_type = cpp_sign["return_type"]
        elif sign and sign.get("return_type"):
            ret_type = sign["return_type"]
            
        if is_inplace:
            # Special logic for in-place modification
            ret_type_check = str(sign.get("return_type", "")) if sign else ""
            cpp_ret = str(cpp_sign.get("return_type", "")) if cpp_sign else ""
            
            # Identify the argument to serialize (usually the first one)
            arg_to_serialize = arg_names[0] if arg_names else "res"
            arg_type = ""
            if cpp_sign and cpp_sign.get("args"):
                arg_type = cpp_sign["args"][0]
            
            serializer = ""
            if "ListNode" in arg_type: serializer = "_serialize_list"
            elif "TreeNode" in arg_type: serializer = "_serialize_tree"
            
            if "int" in ret_type_check or "int" in cpp_ret:
                if serializer:
                    output_logic = f"result = sol.{sign['name']}(*args); print(json.dumps({serializer}(params['{arg_to_serialize}'][:result]), separators=(',', ':')))"
                else:
                    output_logic = f"result = sol.{sign['name']}(*args); print(json.dumps(params['{arg_to_serialize}'][:result], separators=(',', ':')))"
            else:
                if serializer:
                    output_logic = f"sol.{sign['name']}(*args); print(json.dumps({serializer}(params['{arg_to_serialize}']), separators=(',', ':')))"
                else:
                    output_logic = f"sol.{sign['name']}(*args); print(json.dumps(params['{arg_to_serialize}'], separators=(',', ':')))"
        elif "TreeNode" in ret_type:
            output_logic = f"result = sol.{sign['name'] if sign else 'solve'}(*args); print(json.dumps([_serialize_tree(x) for x in result], separators=(',', ':')))" if "vector" in ret_type or "List[" in ret_type else f"result = sol.{sign['name'] if sign else 'solve'}(*args); print(json.dumps(_serialize_tree(result), separators=(',', ':')))"
        elif "ListNode" in ret_type:
            output_logic = f"result = sol.{sign['name'] if sign else 'solve'}(*args); print(json.dumps([_serialize_list(x) for x in result], separators=(',', ':')))" if "vector" in ret_type or "List[" in ret_type else f"result = sol.{sign['name'] if sign else 'solve'}(*args); print(json.dumps(_serialize_list(result), separators=(',', ':')))"
        else:
            output_logic = f"result = sol.{sign['name'] if sign else 'solve'}(*args); print(result if isinstance(result, str) else json.dumps(result, separators=(',', ':')))"

        wrapper_append = f"""
import sys
import json
import re
import math
import traceback
sys.setrecursionlimit(2000)
from collections import *
from heapq import *
from bisect import *
from functools import *
from itertools import *
from typing import *

def parse_input(line):
    res = {{}}
    line = line.strip()
    if not line: return res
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
        if c == ',' and depth == 0 and not in_quote:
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

if __name__ == "__main__":
    sol = Solution()
    for line in sys.stdin:
        line = line.strip()
        if not line: continue
        params = parse_input(line)
        try:
            args = []
            param_values = list(params.values())
            for i, arg_name in enumerate({arg_names}):
                if arg_name in params:
                    args.append(params[arg_name])
                elif i < len(param_values) and len(params) == len({arg_names}):
                    args.append(param_values[i])
                elif arg_name == 'n' and '_global_graph' in globals() and _global_graph:
                    args.append(len(_global_graph))
                elif "raw" in params and i == 0:
                    args.append(params["raw"])
                else:
                    args.append(None)
            
            {output_logic}
        except Exception as e:
            import traceback
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)
"""
        return wrapper_prepend, wrapper_append

    def add_arguments(self, parser):
        parser.add_argument('--start', type=int, default=1, help='Start problem ID')
        parser.add_argument('--end', type=int, default=50, help='End problem ID')

    def handle(self, *args, **options):
        start_id = options['start']
        end_id = options['end']

        creator = User.objects.filter(admin_type=AdminType.SUPER_ADMIN).first()
        if not creator:
            creator = User.objects.first()

        # Group problem IDs by range (e.g., 0000-0099, 0100-0199)
        id_ranges = {}
        for pid in range(start_id, end_id + 1):
            range_start = (pid // 100) * 100
            range_end = range_start + 99
            range_str = f"{range_start:04d}-{range_end:04d}"
            if range_str not in id_ranges:
                id_ranges[range_str] = []
            id_ranges[range_str].append(pid)

        for range_str, pids in id_ranges.items():
            self.stdout.write(f"\\nProcessing range {range_str}...")
            
            repo_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
            try:
                response = requests.get(repo_url)
                response.raise_for_status()
                folders = response.json()
                self.stdout.write(f"Found {len(folders)} items in {range_str}")
            except Exception as e:
                self.stderr.write(f"Error fetching directory listing for {range_str}: {e}")
                continue

            # Map ID to folder name
            id_to_folder = {}
            for folder in folders:
                if folder['type'] == 'dir':
                    match = re.match(r"^(\d+)\.", folder['name'])
                    if match:
                        id_to_folder[int(match.group(1))] = folder['name']

            for pid in pids:
                if pid not in id_to_folder:
                    self.stdout.write(f"PID {pid} not found in id_to_folder. Keys: {list(id_to_folder.keys())[:10]}...")
                    continue

                folder_name = id_to_folder[pid]
                readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
                
                self.stdout.write(f"Importing LeetCode-{pid}: {folder_name}...")
                
                try:
                    resp = requests.get(readme_url)
                    resp.raise_for_status()
                    content = resp.text
                except Exception as e:
                    continue

                # Parse Metadata
                difficulty_str = "Easy"
                title = folder_name.split('.', 1)[1] if '.' in folder_name else folder_name
                
                frontmatter_match = re.search(r"^---\n(.*?)\n---", content, re.DOTALL)
                if frontmatter_match:
                    fm_text = frontmatter_match.group(1)
                    diff_match = re.search(r"difficulty:\s*(\w+)", fm_text)
                    if diff_match:
                        difficulty_str = diff_match.group(1)

                desc_match = re.search(r"<!-- description:start -->(.*?)<!-- description:end -->", content, re.DOTALL)
                description_html = desc_match.group(1).strip() if desc_match else "No description found."

                constraints_html = ""
                constraints_match = re.search(r"<p><strong>Constraints:</strong></p>(.*?)($|<!--|###)", description_html, re.DOTALL | re.IGNORECASE)
                if constraints_match:
                    constraints_html = constraints_match.group(1).strip()
                    description_html = description_html.replace(constraints_match.group(0), "").strip()

                samples = []
                # Support both <pre> and <div class="example-block">
                example_blocks = re.findall(r"(?:Example \d+:|<strong>Example \d+:</strong>).*?(?:<pre>|<div class=\"example-block\">)(.*?)(?:</pre>|</div>)", content, re.DOTALL | re.IGNORECASE)
                for block in example_blocks:
                    block_stripped = re.sub('<[^<]+?>', '', block).strip()
                    input_match = re.search(r"Input:\s*(.*?)(?=\s*Output:|$)", block_stripped, re.S | re.I)
                    output_match = re.search(r"Output:\s*(.*?)(?=\s*Explanation:|\s*Example \d+:|\n\s*\n|$)", block_stripped, re.S | re.I)
                    if input_match and output_match:
                        raw_output = output_match.group(1).strip()
                        # Unescape HTML entities like &quot;
                        clean_output = html.unescape(raw_output)
                        # Remove surrounding quotes if they exist in the sample
                        if clean_output.startswith('"') and clean_output.endswith('"'):
                            clean_output = clean_output[1:-1]
                        
                        raw_input = input_match.group(1).strip()
                        clean_input = html.unescape(raw_input)

                        # For in-place modification problems, the output in README is often "k, nums = [...]"
                        # We should extract the array part if our wrapper only prints the array
                        if any(kw in description_html.lower() for kw in ["in-place", "modify the input", "return the new length"]):
                            array_match = re.search(r'(\[.*\])', clean_output)
                            if array_match:
                                clean_output = array_match.group(1)
                        
                        # Ensure trailing newlines for consistent reading
                        if not clean_input.endswith('\n'): clean_input += '\n'
                        if not clean_output.endswith('\n'): clean_output += '\n'

                        samples.append({
                            "input": clean_input,
                            "output": clean_output
                        })

                display_id = f"LC-{pid}"
                difficulty = Difficulty.LOW if difficulty_str == "Easy" else (Difficulty.MID if difficulty_str == "Medium" else Difficulty.HIGH)
                description_html = re.sub(r"<p><strong class=\"example\">Example.*?<\\/pre>", "", description_html, flags=re.DOTALL | re.IGNORECASE)

                test_case_id = f"leetcode_{pid}_test_cases"
                test_case_score = [{"score": 100 // len(samples) if samples else 100, "input_name": f"{i+1}.in", "output_name": f"{i+1}.out"} for i in range(len(samples))] if samples else []
                
                test_case_dir = f"/app/data/test_case/{test_case_id}"
                os.makedirs(test_case_dir, exist_ok=True)
                for i, sample in enumerate(samples):
                    with open(os.path.join(test_case_dir, f"{i+1}.in"), "w") as f:
                        f.write(sample["input"])
                    with open(os.path.join(test_case_dir, f"{i+1}.out"), "w") as f:
                        f.write(sample["output"])
                
                info = {
                    "test_case_number": len(samples),
                    "test_cases": {str(i+1): {"stripped_output_md5": "", "input_size": len(sample["input"]), "output_size": len(sample["output"]), "input_name": f"{i+1}.in", "output_name": f"{i+1}.out"} for i, sample in enumerate(samples)},
                    "spj": True
                }
                with open(os.path.join(test_case_dir, "info"), "w") as f:
                    json.dump(info, f)

                cpp_sign, py_sign = self.extract_signatures(content)
                
                cpp_code_match = re.search(r'```cpp\n(.*?)```', content, re.DOTALL)
                if cpp_code_match:
                    orig_cpp = cpp_code_match.group(1)
                    # Patch C++23 'deducing this' -> y_combinator
                    # Regex to capture the whole declaration including the body and closing };
                    # We use a lazy match for the body but ensure it ends with };
                    y_regex = r'auto\s+(\w+)\s*=\s*\[(.*?)\]\(\s*this\s+auto&&\s+\1(.*?)\)\s*(->\s*[\w<>:]+)?\s*\{(.*?)\};'
                    y_replacement = r'auto \1 = make_y_combinator([\2](auto& \1\3) \4 {\5});'
                    patched_cpp = re.sub(y_regex, y_replacement, orig_cpp, flags=re.DOTALL)
                    
                    # Handle the case where -> void is missing for recursive lambdas (G++ C++20 requirement)
                    y_void_regex = r'auto\s+(\w+)\s*=\s*make_y_combinator\(\[(.*?)\]\(auto&\s+\1(.*?)\)\s*(\{)'
                    y_void_replacement = r'auto \1 = make_y_combinator([\2](auto& \1\3) -> void \4'
                    patched_cpp = re.sub(y_void_regex, y_void_replacement, patched_cpp)

                    # Patch VLAs (Variable Length Arrays)
                    # More inclusive type regex: supports pointers, long long, etc.
                    type_regex = r'(?:int|long|long\s+long|double|float|char|bool|ListNode\*|TreeNode\*)'
                    vla_2d_regex = rf'({type_regex})\s+(\w+)\s*\[([^\]]+)\]\s*\[([^\]]+)\]\s*;'
                    vla_2d_replacement = r'vector<vector<\1>> \2(\3, vector<\1>(\4));'
                    patched_cpp = re.sub(vla_2d_regex, vla_2d_replacement, patched_cpp)
                    vla_1d_regex = rf'({type_regex})\s+(\w+)\s*\[([^\[\]]+)\]\s*;'
                    vla_1d_replacement = r'vector<\1> \2(\3);'
                    patched_cpp = re.sub(vla_1d_regex, vla_1d_replacement, patched_cpp)

                    # Remove memset(f, 0, sizeof f) for patched VLAs as vector is already zero-initialized
                    # And memset(f, 0, sizeof f) fails on vector objects.
                    # We match memset(var, 0, sizeof var) or memset(var, 0, sizeof(var))
                    memset_regex = r'memset\s*\(\s*(\w+)\s*,\s*0\s*,\s*sizeof\s*\(*\1\)*\s*\)\s*;'
                    patched_cpp = re.sub(memset_regex, r'(void)0;', patched_cpp)

                    if patched_cpp != orig_cpp:
                        content = content.replace(orig_cpp, patched_cpp)
                        self.stdout.write(f"Patched C++ features in LC-{pid}")

                cpp_prepend_part, cpp_append = self.generate_cpp_wrapper(cpp_sign, description_html)
                py_prepend_part, py_append = self.generate_py_wrapper(py_sign, cpp_sign, description_html)
                
                cpp_prepend_base = """#include <iostream>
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
#include <type_traits>
using namespace std;

#if __cplusplus >= 202002L
namespace ranges = std::ranges;
#endif

#ifndef Y_COMBINATOR_DEFINED
#define Y_COMBINATOR_DEFINED
template <class F> struct y_combinator {
    F f;
    template <class... Args> decltype(auto) operator()(Args &&...args) const {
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
    else if (s.length() >= 2 && s.front() == '\\'' && s.back() == '\\'') s = s.substr(1, s.length() - 2);
    stringstream ss(s);
    T val;
    ss >> val;
    return val;
}
template<>
string _parseValue<string>(string s) {
    if (s.length() >= 2 && s.front() == '"' && s.back() == '"') s = s.substr(1, s.length() - 2);
    else if (s.length() >= 2 && s.front() == '\\'' && s.back() == '\\'') s = s.substr(1, s.length() - 2);
    return s;
}
template<>
char _parseValue<char>(string s) {
    if (s.length() >= 2 && s.front() == '"' && s.back() == '"') s = s.substr(1, s.length() - 2);
    else if (s.length() >= 2 && s.front() == '\\'' && s.back() == '\\'') s = s.substr(1, s.length() - 2);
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
        if constexpr (is_same_v<T, string> || is_same_v<T, char>) res += "\\\"" + _serializeValue(v[i]) + "\\\"";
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
"""
                cpp_prepend = cpp_prepend_base + cpp_prepend_part
                
                cpp_template = build_problem_template(
                    prepend=cpp_prepend,
                    template="// Solution implementation\n" if not cpp_sign else f"class Solution {{\npublic:\n    {cpp_sign['return_type']} {cpp_sign['name']}({', '.join(cpp_sign['args'])}) {{\n        \n    }}\n}};\n",
                    append=cpp_append,
                    marker="//"
                )
                
                py_prepend_base = """import sys
import json
import re
import math
import heapq
import bisect
from math import inf
from collections import deque, Counter, defaultdict

sys.setrecursionlimit(10000)

from typing import List, Optional

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def _build_list(nodes):
    if not nodes: return None
    dummy = ListNode()
    curr = dummy
    for val in nodes:
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next

def _build_tree(nodes):
    if not nodes or nodes[0] is None: return None
    root = TreeNode(nodes[0])
    queue = [root]
    i = 1
    while queue and i < len(nodes):
        curr = queue.pop(0)
        if i < len(nodes) and nodes[i] is not None:
            curr.left = TreeNode(nodes[i])
            queue.append(curr.left)
        i += 1
        if i < len(nodes) and nodes[i] is not None:
            curr.right = TreeNode(nodes[i])
            queue.append(curr.right)
        i += 1
    return root

def _serialize_list(head):
    res = []
    curr = head
    while curr:
        res.append(curr.val)
        curr = curr.next
    return res

def _serialize_tree(root):
    if not root: return []
    res = []
    queue = [root]
    while queue:
        curr = queue.pop(0)
        if curr:
            res.append(curr.val)
            queue.append(curr.left)
            queue.append(curr.right)
        else:
            res.append(None)
    while res and res[-1] is None:
        res.pop()
    return res
"""
                py_template = build_problem_template(
                    prepend=py_prepend_base + py_prepend_part,
                    template="class Solution:\n    def solve(self, *args, **kwargs):\n        pass\n" if not py_sign else f"class Solution:\n    def {py_sign['name']}(self, {', '.join(py_sign['args'])}):\n        pass\n",
                    append=py_append,
                    marker="#"
                )

                Problem.objects.update_or_create(
                    _id=display_id,
                    defaults={
                        "title": title,
                        "description": description_html,
                        "input_description": "",
                        "output_description": "",
                        "constraints": constraints_html,
                        "samples": samples,
                        "difficulty": difficulty,
                        "created_by": creator,
                        "visible": True,
                        "languages": ["C", "C++", "Java", "Python3", "Golang", "JavaScript"],
                        "template": {
                            "C++": cpp_template,
                            "Python3": py_template
                        }, 
                        "spj_config": {"exe_name": "spj-{spj_version}", "command": "{exe_path} {in_file_path} {user_out_file_path}", "seccomp_rule": None},
                        "spj_compile_config": {"src_name": "spj-{spj_version}.cpp", "exe_name": "spj-{spj_version}", "command": "/usr/bin/g++ -O2 -w -std=c++11 {src_path} -o {exe_path}"},
                        "time_limit": 2000,
                        "memory_limit": 256,
                        "rule_type": ProblemRuleType.ACM,
                        "test_case_id": test_case_id,
                        "test_case_score": test_case_score,
                        "spj": True,
                        "spj_language": "C++",
                        "spj_code": LEETCODE_SPJ_CODE,
                        "spj_version": hashlib.md5(LEETCODE_SPJ_CODE.encode()).hexdigest(),
                    }
                )

                self.stdout.write(self.style.SUCCESS(f"Successfully processed {display_id}"))
