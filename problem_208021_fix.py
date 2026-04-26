import sys

sys.setrecursionlimit(200000)
input = sys.stdin.read

def solve():
    data = input().split()
    if not data:
        return
    
    idx = 0
    n = int(data[idx])
    idx += 1
    
    a = [0] + [int(x) for x in data[idx:idx+n]]
    idx += n
    
    adj = [[] for _ in range(n + 1)]
    for _ in range(n - 1):
        u = int(data[idx])
        v = int(data[idx+1])
        adj[u].append(v)
        adj[v].append(u)
        idx += 2
        
    entry = [0] * (n + 1)
    exit_time = [0] * (n + 1)
    timer = 0
    p = [0] * (n + 1)
    
    def dfs(u, parent, current_xor):
        nonlocal timer
        timer += 1
        entry[u] = timer
        p[u] = current_xor ^ a[u]
        for v in adj[u]:
            if v != parent:
                dfs(v, u, p[u])
        exit_time[u] = timer
        
    dfs(1, 0, 0)
    
    if idx >= len(data):
        return
        
    q = int(data[idx])
    idx += 1
    
    for _ in range(q):
        if idx >= len(data):
            break
        t = int(data[idx])
        idx += 1
        
        if t == 1:
            u = int(data[idx])
            x = int(data[idx+1])
            idx += 2
            for i in range(1, n + 1):
                if entry[u] <= entry[i] <= exit_time[u]:
                    p[i] ^= x
        else:
            u_ignored = int(data[idx])
            idx += 1
            max_xor = 0
            # Include 0 to handle paths from root correctly
            all_p = [p[i] for i in range(1, n + 1)] + [0]
            # O(N^2) max XOR
            for i in range(len(all_p)):
                for j in range(i + 1, len(all_p)):
                    val = all_p[i] ^ all_p[j]
                    if val > max_xor:
                        max_xor = val
            print(max_xor)

if __name__ == "__main__":
    solve()
