import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models import User

noids = User.objects.filter(email__endswith="@nexuscode.in")
print(f"Total Noid accounts found: {noids.count()}")

for noid in noids[:20]:
    print(f"- {noid.username} ({noid.email})")

if noids.count() > 20:
    print("...")
