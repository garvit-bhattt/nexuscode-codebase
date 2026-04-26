//PREPEND BEGIN
from typing import List, Optional
import json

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


_global_graph = []
_global_pick = 0

//PREPEND END

//TEMPLATE BEGIN
class Solution:
    def __init__(self, val=0, next=None):
        pass

//TEMPLATE END

//APPEND BEGIN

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
            
    if 'list1' in res: res['list1'] = _build_list(res['list1'])
    elif 'raw' in res and len(['list1', 'list2']) == 1: res['raw'] = _build_list(res['raw'])
    if 'list2' in res: res['list2'] = _build_list(res['list2'])
    elif 'raw' in res and len(['list1', 'list2']) == 1: res['raw'] = _build_list(res['raw'])

    return res

if __name__ == "__main__":
    sol = Solution()
    for line in sys.stdin:
        line = line.strip()
        if not line: continue
        params = parse_input(line)
        try:
            args = []
            for arg_name in ['list1', 'list2']:
                if arg_name in params:
                    args.append(params[arg_name])
                elif arg_name == 'n' and '_global_graph' in globals() and _global_graph:
                    args.append(len(_global_graph))
                elif "raw" in params and len(['list1', 'list2']) == 1:
                    args.append(params["raw"])
                else:
                    args.append(None)
            
            result = sol.__init__(*args); print(json.dumps(_serialize_list(result), separators=(',', ':')))
        except Exception as e:
            import traceback
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)

//APPEND END