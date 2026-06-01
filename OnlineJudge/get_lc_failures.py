import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

import json
from problem.models import Problem
from submission.models import Submission

def get_failures():
    probs = Problem.objects.filter(source__startswith="LeetCode ")
    results = {"WA": [], "RE": [], "TLE": [], "CE": [], "SE": [], "NO_SUB": [], "PENDING": []}
    res_mapping = {
        -2: "CE",
        -1: "WA",
        1: "TLE",
        2: "TLE",
        3: "MLE",
        4: "RE",
        5: "SE",
        6: "PENDING",
        7: "JUDGING",
    }
    
    total_probs = 0
    ac_count = 0
    
    for p in probs:
        lc_id_str = p.source.replace("LeetCode ", "")
        try:
            lc_id = int(lc_id_str)
        except:
            continue
            
        total_probs += 1
        subs = Submission.objects.filter(problem=p, language="Python3").order_by("-create_time")
        if not subs.exists():
            results["NO_SUB"].append(lc_id)
            continue
        
        latest = subs.first()
        if latest.result == 0:
            ac_count += 1
            continue
            
        res_str = res_mapping.get(latest.result, str(latest.result))
        results.setdefault(res_str, []).append(lc_id)
    
    summary = {
        "total": total_probs,
        "ac": ac_count,
        "failures": results
    }
    print("DIAGNOSTIC_BEGIN")
    print(json.dumps(summary, indent=2))
    print("DIAGNOSTIC_END")

if __name__ == "__main__":
    get_failures()
