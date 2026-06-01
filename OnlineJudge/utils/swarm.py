import random
import hashlib

def get_swarm_ip(user_id):
    """
    Generates a deterministic but realistic-looking IP address for a Noid user.
    Uses the user_id as a seed so the same Noid always appears to come from the same IP
    (simulating a persistent residential/office connection).
    """
    # Use user_id to seed the random for consistency
    seed = int(hashlib.md5(str(user_id).encode()).hexdigest(), 16)
    rng = random.Random(seed)
    
    # Common Indian ISP Ranges (Examples)
    # Reliance Jio: 157.32.0.0/11, 49.200.0.0/13
    # Airtel: 122.160.0.0/11
    # BSNL: 117.192.0.0/10
    
    ranges = [
        (157, 32, 63),   # Jio 1
        (49, 201, 207),  # Jio 2
        (122, 161, 191), # Airtel
        (117, 193, 255), # BSNL
        (103, 21, 25),   # Misc Corporate
        (27, 4, 30)      # Misc Residential
    ]
    
    first, second_start, second_end = rng.choice(ranges)
    second = rng.randint(second_start, second_end)
    third = rng.randint(0, 255)
    fourth = rng.randint(1, 254)
    
    ip = f"{first}.{second}.{third}.{fourth}"

    # Realistic User Agents
    user_agents = [
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15"
    ]
    ua = rng.choice(user_agents)
    
    return ip, ua
