import json
from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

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

class Solution:
    def generateTrees(self, n):
        if n == 0: return []
        def build(s, e):
            if s > e: return [None]
            res = []
            for i in range(s, e + 1):
                left_trees = build(s, i - 1)
                right_trees = build(i + 1, e)
                for l in left_trees:
                    for r in right_trees:
                        res.append(TreeNode(i, l, r))
            return res
        return build(1, n)

sol = Solution()
result = sol.generateTrees(1)
try:
    [r.sort() for r in result if isinstance(r, list)] if result and isinstance(result, list) and isinstance(result[0], list) else None
    result.sort() if isinstance(result, list) else None
except: pass; print(json.dumps([_serialize_tree(x) for x in result], separators=(',', ':')))
