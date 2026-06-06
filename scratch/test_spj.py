import os
import sys
import django

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "OnlineJudge"))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from problem.models import Problem

spj_problems = Problem.objects.filter(spj=True)
print(f"Total SPJ problems: {spj_problems.count()}")
for p in spj_problems[:10]:
    print(f"ID: {p.id}, _id: {p._id}, Title: {p.title}, Language: {p.spj_language}")
