import os
import sys
import django

# Add current directory to path
sys.path.append(os.getcwd())
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from conf.models import JudgeServer
from django.utils import timezone

healthy_since = timezone.now() - timezone.timedelta(seconds=30)
servers = JudgeServer.objects.all()

print(f"Total Judge Servers: {servers.count()}")
for s in servers:
    is_healthy = s.last_heartbeat >= healthy_since if s.last_heartbeat else False
    status = "HEALTHY" if is_healthy else "OFFLINE"
    print(f"ID: {s.id} | Name: {s.name} | Status: {status} | HB: {s.last_heartbeat} | Disabled: {s.is_disabled}")
