import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models_activity import AdminActivityLog

logs = AdminActivityLog.objects.filter(action="CONFIG_CHANGE").order_by("-timestamp")[:10]
print(f"Total CONFIG_CHANGE logs: {AdminActivityLog.objects.filter(action='CONFIG_CHANGE').count()}")

for log in logs:
    print(f"- {log.timestamp}: {log.username} changed {log.details}")
