
import sys

def solve():
    n = 8
    A_init = [0, 13, 8, 3, 14, 16, 15, 10, 11]
    adj = [[] for _ in range(n+1)]
    edges = [(1, 2), (1, 3), (1, 4), (1, 5), (5, 6), (5, 7), (1, 8)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)

    queries = [
        (1, 4, 6),
        (2, 4),
        (2, 5),
        (1, 7, 9),
        (2, 8)
    ]
    expected = [30, 30, 27]

    def get_initial_ps():
        p = [0]*(n+1)
        in_t = [0]*(n+1)
        out_t = [0]*(n+1)
        timer = 0
        stack = [(1, 0, 0)]
        while stack:
            u, par, px = stack.pop()
            px ^= A_init[u]
            p[u] = px
            timer += 1
            in_t[u] = timer
            for v in adj[u]:
                if v != par:
                    stack.append((v, u, px))
            out_t[u] = timer
        return p, in_t, out_t

    def test(query_type_name, update_type):
        ps_init, in_t, out_t = get_initial_ps()
        # Create a mapping from node to its initial prefix XOR in an euler array
        euler = [0]*(n+1)
        for i in range(1, n+1):
            euler[in_t[i]] = ps_init[i]
            
        results = []
        for q in queries:
            if q[0] == 1:
                u, x = q[1], q[2]
                if update_type == "subtree":
                    for i in range(in_t[u], out_t[u]+1):
                        euler[i] ^= x
                else: # single node at u
                    # This would only affect u and its descendants.
                    # But if the query is on euler[in_t[u]], it's the same as subtree update for descendants.
                    for i in range(in_t[u], out_t[u]+1):
                        euler[i] ^= x
            else:
                u = q[1]
                val_u = euler[in_t[u]]
                # Possible Logics
                if query_type_name == "max_xor_with_u":
                    res = 0
                    for i in range(1, n+1):
                        res = max(res, val_u ^ euler[i])
                    results.append(res)
                elif query_type_name == "max_xor_with_u_and_0":
                    res = val_u # XOR with 0
                    for i in range(1, n+1):
                        res = max(res, val_u ^ euler[i])
                    results.append(res)
                elif query_type_name == "max_path_in_tree":
                    res = 0
                    for i in range(1, n+1):
                        for j in range(i, n+1):
                            res = max(res, euler[i] ^ euler[j])
                    results.append(res)
                elif query_type_name == "max_prefix_in_subtree":
                    res = 0
                    for i in range(in_t[u], out_t[u]+1):
                        res = max(res, euler[i])
                    results.append(res)

        if results == expected:
            print(f"MATCH FOUND: {query_type_name} with {update_type} updates")
            return True
        return False

    combinations = [
        ("max_xor_with_u", "subtree"),
        ("max_xor_with_u_and_0", "subtree"),
        ("max_path_in_tree", "subtree"),
        ("max_prefix_in_subtree", "subtree")
    ]
    for q_type, u_type in combinations:
        test(q_type, u_type)

solve()
