from debug_a2z102 import parse_input

line = "[3,9,20,null,null,15,7]"
res = parse_input(line)
print("FINAL RES:")
for k, v in res.items():
    print(f"{k} -> {type(v)}")
    if k == 'root':
        print(f"Is TreeNode? {v.__class__.__name__}")
        if isinstance(v, list):
            print(f"List contents: {v}")
