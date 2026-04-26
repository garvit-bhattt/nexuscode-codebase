import sys

# Simulation of user's code logic
def solve():
    # Input from sample
    N = 8
    A = [0, 13, 8, 3, 14, 16, 15, 10, 11]
    adj = [[], [2, 3, 4, 5, 8], [1], [1], [1], [1, 6, 7], [5], [5], [1]]
    
    in_t = [0] * (N + 1)
    out_t = [0] * (N + 1)
    euler = [0] * (N + 1)
    timer = 0
    
    def dfs(u, p, px):
        nonlocal timer
        px ^= A[u]
        timer += 1
        in_t[u] = timer
        euler[timer] = px
        for v in adj[u]:
            if v != p:
                dfs(v, u, px)
        out_t[u] = timer

    dfs(1, 0, 0)
    
    # Trie simulation
    def get_max_xor(val, current_euler):
        mx = 0
        for x in current_euler[1:]:
            mx = max(mx, val ^ x)
        return mx

    queries = [
        (1, 4, 6),
        (2, 4),
        (2, 5),
        (1, 7, 9),
        (2, 8)
    ]
    
    results = []
    for q in queries:
        if q[0] == 1:
            u, x = q[1], q[2]
            for i in range(in_t[u], out_t[u] + 1):
                euler[i] ^= x
        else:
            u = q[1]
            val = euler[in_t[u]]
            results.append(get_max_xor(val, euler))
            
    print("Results:", results)

solve()
