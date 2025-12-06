
import os
import django
import hashlib

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models import User

def migrate_tokens():
    users = User.objects.filter(open_api=True, open_api_appkey__isnull=False)
    count = 0
    print(f"Found {users.count()} users with Open API keys.")
    
    for user in users:
        raw_key = user.open_api_appkey
        # Check if already hashed (length 64 for sha256)
        # Assuming existing keys are not length 64 hex strings, typically they are rand_str()
        if len(raw_key) == 64:
            # check if it looks like hex
            try:
                int(raw_key, 16)
                print(f"User {user.username} key already looks hashed. Skipping.")
                continue
            except ValueError:
                pass
        
        hashed_key = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()
        user.open_api_appkey = hashed_key
        user.save(update_fields=["open_api_appkey"])
        print(f"Hashed key for user: {user.username}")
        count += 1
        
    print(f"Successfully hashed {count} tokens.")

if __name__ == "__main__":
    migrate_tokens()
