Django VERSION (5, 1, 3, 'final', 0)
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
    def twoSum(self, nums, target):
        pass

//TEMPLATE END

//APPEND BEGIN

import sys
import json
import re

def parse_input(line):
    res = {}
    
    # Try regex assignment
    # e.g., nums = [1,2,3], target = 9, s = "hello"
    matches = re.findall(r'(\\w+)\\s*=\\s*(\\[.*?\\]|\\".*?\\"|\\d+(?:\\.\\d+)?)', line)
    for var, val in matches:
        try:
            res[var] = json.loads(val.replace("'", '"'))
        except:
            res[var] = val.strip('"')
            
    if not res:
        # Try raw value
        try:
            res["raw"] = json.loads(line.replace("'", '"'))
        except:
            res["raw"] = line.strip('"')
            

    return res

if __name__ == "__main__":
    sol = Solution()
    for line in sys.stdin:
        line = line.strip()
        if not line: continue
        params = parse_input(line)
        try:
            args = []
            for arg_name in ['nums', 'target']:
                if arg_name in params:
                    args.append(params[arg_name])
                elif arg_name == 'n' and '_global_graph' in globals() and _global_graph:
                    args.append(len(_global_graph))
                elif "raw" in params and len(['nums', 'target']) == 1:
                    args.append(params["raw"])
                else:
                    args.append(None)
            
            result = sol.twoSum(*args)
            print(json.dumps(result, separators=(',', ':')))
        except Exception as e:
            pass

//APPEND END
