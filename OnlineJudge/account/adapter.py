from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from account.models import User

class NexusSocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, sociallogin):
        """
        Invoked just before the social login process is finished.
        We check if a user with the same email already exists and link them
        automatically to avoid the signup form collision.
        """
        # If social account is already linked, do nothing
        if sociallogin.is_existing:
            return

        # Get the email from the social account
        if not sociallogin.email_addresses:
            return

        email = sociallogin.email_addresses[0].email
        
        # Search for an existing user with this email
        try:
            user = User.objects.get(email__iexact=email)
            # Link the social account to the discovered user
            sociallogin.connect(request, user)
        except User.DoesNotExist:
            # No conflict, allow standard auto-signup to proceed
            pass
