from django.db.models import Count, Q
from utils.api import APIView
from account.decorators import super_admin_required
from submission.models import Submission, JudgeStatus
from contest.models import Contest


class ContestStatsBatchAPI(APIView):
    """
    Get quick stats for multiple contests at once
    Returns: participant count, submission count, completion rate, top score for each contest
    """
    @super_admin_required
    def get(self, request):
        contest_ids = request.GET.get("contest_ids", "")
        if not contest_ids:
            return self.error("Contest IDs are required")
        
        try:
            # Parse comma-separated contest IDs
            id_list = [int(cid.strip()) for cid in contest_ids.split(",") if cid.strip()]
        except ValueError:
            return self.error("Invalid contest ID format")
        
        if not id_list:
            return self.error("No valid contest IDs provided")
        
        # Fetch contests
        contests = Contest.objects.filter(id__in=id_list)
        
        stats_map = {}
        for contest in contests:
            # Get all submissions for this contest
            contest_subs = Submission.objects.filter(contest_id=contest.id)
            
            # Calculate stats
            participants = contest_subs.values('user_id').distinct().count()
            total_submissions = contest_subs.count()
            
            # Get user stats to find top score and completion rate
            if participants > 0:
                user_data = {}
                for sub in contest_subs:
                    user_id = sub.user_id
                    if user_id not in user_data:
                        user_data[user_id] = {
                            'total_score': 0,
                            'solved_count': 0
                        }
                    if sub.result == JudgeStatus.ACCEPTED:
                        user_data[user_id]['solved_count'] += 1
                        # Get score from statistic_info if available
                        if hasattr(sub, 'statistic_info') and sub.statistic_info:
                            if isinstance(sub.statistic_info, dict) and 'score' in sub.statistic_info:
                                user_data[user_id]['total_score'] += sub.statistic_info.get('score', 0)
                
                # Top score
                top_score = max(u['total_score'] for u in user_data.values()) if user_data else 0
                
                # Completion rate (users with at least 1 AC)
                users_with_solution = sum(1 for u in user_data.values() if u['solved_count'] > 0)
                completion_rate = round((users_with_solution / participants * 100), 1) if participants > 0 else 0
            else:
                top_score = 0
                completion_rate = 0
            
            stats_map[contest.id] = {
                'contest_id': contest.id,
                'participants': participants,
                'submissions': total_submissions,
                'top_score': top_score,
                'completion_rate': completion_rate
            }
        
        return self.success(stats_map)
