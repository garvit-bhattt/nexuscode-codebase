from django.apps import AppConfig
import sys

class JudgeConfig(AppConfig):
    name = 'judge'

    def ready(self):
        print(">>> JUDGE APP READY! <<<", file=sys.stderr)
        try:
            import judge.tasks
            print(">>> JUDGE TASKS IMPORTED! <<<", file=sys.stderr)
        except Exception as e:
            print(f">>> JUDGE TASKS IMPORT ERROR: {str(e)} <<<", file=sys.stderr)
            import traceback
            traceback.print_exc(file=sys.stderr)
