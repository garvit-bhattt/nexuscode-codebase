from django.core.management.base import BaseCommand
from django.db import transaction
from contest.models import Contest, ACMContestRank, OIContestRank, ContestRuleType
from submission.models import Submission, JudgeStatus
from account.models import User, AdminType
from django.core.cache import cache
from utils.constants import CacheKey


class Command(BaseCommand):
    help = 'Rebuild contest ranks - Usage: python manage.py rebuild_contest_ranks --contest-id 13'

    def add_arguments(self, parser):
        parser.add_argument('--contest-id', type=int, help='Contest ID to rebuild')

    def handle(self, *args, **options):
        contest_id = options['contest_id']
        contest = Contest.objects.get(id=contest_id)
        
        # Get rank model
        RankModel = ACMContestRank if contest.rule_type == ContestRuleType.ACM else OIContestRank
        
        # Get all users with submissions
        user_ids = Submission.objects.filter(contest=contest).values_list('user_id', flat=True).distinct()
        users = User.objects.filter(id__in=user_ids, admin_type=AdminType.REGULAR_USER)
        
        for user in users:
            rank, created = RankModel.objects.get_or_create(user=user, contest=contest)
            
            # Reset
            if contest.rule_type == ContestRuleType.OI:
                rank.total_score = 0
            else:
                rank.accepted_number = 0
                rank.total_time = 0
            rank.submission_info = {}
            
            # Recalculate
            for sub in Submission.objects.filter(contest=contest, user=user).order_by('create_time'):
                pid = str(sub.problem_id)
                if contest.rule_type == ContestRuleType.OI:
                    score = sub.statistic_info.get('score', 0)
                    if score > rank.submission_info.get(pid, 0):
                        rank.total_score += score - rank.submission_info.get(pid, 0)
                        rank.submission_info[pid] = score
            
            rank.save()
            print(f'Updated rank for {user.username}')
        
        cache.delete(f"{CacheKey.contest_rank_cache}:{contest.id}")
        print('Rank rebuild complete!')
