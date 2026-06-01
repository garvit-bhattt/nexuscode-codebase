import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models import User
from django.db import transaction

noids = User.objects.filter(email__endswith="@nexuscode.in")
count = noids.count()
print(f"Deleting {count} Noid accounts...")

with transaction.atomic():
    noids.delete()

print("Deletion complete.")
