import os
import django
from django.conf import settings

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from allauth.socialaccount.models import SocialApp
from django.contrib.sites.models import Site

def seed_social_apps():
    # Get credentials from environment or replace with actual values
    google_id = os.environ.get("GOOGLE_CLIENT_ID", "REPLACE_WITH_GOOGLE_CLIENT_ID")
    google_secret = os.environ.get("GOOGLE_CLIENT_SECRET", "REPLACE_WITH_GOOGLE_CLIENT_SECRET")
    
    github_id = os.environ.get("GITHUB_CLIENT_ID", "REPLACE_WITH_GITHUB_CLIENT_ID")
    github_secret = os.environ.get("GITHUB_CLIENT_SECRET", "REPLACE_WITH_GITHUB_CLIENT_SECRET")

    # Get the default site
    site = Site.objects.get_or_create(domain='nexuscode.codes', name='NexusCode')[0]
    
    # Google App
    if google_id != "REPLACE_WITH_GOOGLE_CLIENT_ID":
        google_app, created = SocialApp.objects.get_or_create(
            provider='google',
            name='Google'
        )
        google_app.client_id = google_id
        google_app.secret = google_secret
        google_app.sites.add(site)
        google_app.save()
        print(f"Google SocialApp {'created' if created else 'updated'}.")
    else:
        print("Skipping Google SocialApp (no credentials).")

    # GitHub App
    if github_id != "REPLACE_WITH_GITHUB_CLIENT_ID":
        github_app, created = SocialApp.objects.get_or_create(
            provider='github',
            name='GitHub'
        )
        github_app.client_id = github_id
        github_app.secret = github_secret
        github_app.sites.add(site)
        github_app.save()
        print(f"GitHub SocialApp {'created' if created else 'updated'}.")
    else:
        print("Skipping GitHub SocialApp (no credentials).")

if __name__ == "__main__":
    seed_social_apps()
