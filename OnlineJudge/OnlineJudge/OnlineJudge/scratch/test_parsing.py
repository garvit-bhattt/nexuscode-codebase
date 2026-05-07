
import json
import sys
import traceback

def parse_input(line):
    res = {}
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
        if (c == ',' or c == '\n') and depth == 0 and not in_quote:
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
    return res

class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        print(f"DEBUG: isMatch called with s={repr(s)}, p={repr(p)}")
        return False

if __name__ == "__main__":
    line = 's = aa", p = "a'
    params = parse_input(line)
    print(f"DEBUG: params={params}")
    args = []
    param_values = list(params.values())
    for i, arg_name in enumerate(['s', 'p']):
        if arg_name in params:
            args.append(params[arg_name])
        elif "raw" in params and i == 0:
            args.append(params["raw"])
        else:
            args.append(None)
    
    print(f"DEBUG: args={args}")
    sol = Solution()
    sol.isMatch(*args)
