#!/usr/bin/env python3
"""Fix stuck submissions that are older than 1 hour and still in Judging/Pending state."""
import os, django
os.environ['DJANGO_SETTINGS_MODULE'] = 'oj.settings'
django.setup()

from submission.models import Submission
from django.utils import timezone
from datetime import timedelta

now = timezone.now()
cutoff = now - timedelta(hours=1)

jc = Submission.objects.filter(result=6, create_time__lt=cutoff).count()
pc = Submission.objects.filter(result=7, create_time__lt=cutoff).count()
print(f'Old stuck: {jc} judging + {pc} pending')

uj = Submission.objects.filter(result=6, create_time__lt=cutoff).update(result=8)
up = Submission.objects.filter(result=7, create_time__lt=cutoff).update(result=8)
print(f'Fixed: {uj + up}')

sj = Submission.objects.filter(result=6).count()
sp = Submission.objects.filter(result=7).count()
print(f'Remaining: {sj} judging, {sp} pending')
