
import json
from collections import deque
from typing import List, Optional

class TreeNode:
    def __init__(self, val=0, left=None, right=None, next=None):
        self.val = val
        self.left = left
        self.right = right
        self.next = next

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

def parse_input(line):
    res = {}
    line = line.strip()
    if not line: return res
    if '=' not in line:
        try:
            res["raw"] = json.loads(line.replace("'", '"'))
        except:
            res["raw"] = line.strip('"')
        
        # Simplified version of the template logic
        if len(['root']) == 1:
            res["raw"] = _build_tree(res["raw"])
        return res
    return res

line = "[3,9,20,null,null,15,7]"
params = parse_input(line)
print(f"Params: {params}")
print(f"Type of raw: {type(params.get('raw'))}")

args = []
if "raw" in params:
    args.append(params["raw"])

print(f"Args: {args}")
print(f"Root: {args[0]}")
if hasattr(args[0], 'val'):
    print(f"Root.val: {args[0].val}")
else:
    print("Root has no 'val'!")
