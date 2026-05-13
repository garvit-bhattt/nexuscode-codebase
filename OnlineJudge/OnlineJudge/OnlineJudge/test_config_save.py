import os
import django
import json

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models import NoidGlobalConfig
from account.views.admin import NoidConfigAPI
from rest_framework.test import APIRequestFactory, force_authenticate
from account.models import User

user = User.objects.filter(admin_type="Super Admin").first()
factory = APIRequestFactory()

data = {
    "daily_creation_limit": 60,
    "submission_min_amount": 5,
    "submission_max_amount": 25,
    "is_active": True
}

request = factory.post("/api/admin/noid/config/", data, format="json")
force_authenticate(request, user=user)

view = NoidConfigAPI.as_view()
response = view(request)

print(f"Response status: {response.status_code}")
print(f"Response data: {response.data}")

config = NoidGlobalConfig.objects.first()
print(f"Daily Limit in DB: {config.daily_creation_limit}")
print(f"Is Active in DB: {config.is_active}")
