from django.apps import AppConfig


class AccountConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'account'
    label = 'oj_account'
    
    def ready(self):
        # Import signal handlers
        import account.signals.user_profile  # noqa
        import account.signals.activity_tracking  # noqa

        # Monkeypatch AnonymousUser to support custom role checks used in views/decorators
        from django.contrib.auth.models import AnonymousUser

        def is_admin_role(self):
            return False

        def is_admin(self):
            return False

        def is_super_admin(self):
            return False

        def is_contest_admin(self, contest):
            return False

        def can_mgmt_all_problem(self):
            return False

        AnonymousUser.is_admin_role = is_admin_role
        AnonymousUser.is_admin = is_admin
        AnonymousUser.is_super_admin = is_super_admin
        AnonymousUser.is_contest_admin = is_contest_admin
        AnonymousUser.can_mgmt_all_problem = can_mgmt_all_problem
