from django.apps import AppConfig


class AccountConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'account'
    label = 'oj_account'
    
    def ready(self):
        # Import signal handlers
        import account.signals.user_profile  # noqa
        import account.signals.activity_tracking  # noqa
