from account.decorators import admin_role_required
from utils.api import APIView
from submission.models import Submission, JudgeStatus
from django.db.models import Sum, Avg, Count
from django.db import models

class ContestDetailAPI(APIView):
    """
    Comprehensive contest analytics endpoint
    Returns: summary stats, problem stats, participant leaderboard
    """
    @admin_role_required
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Contest ID is required")
        
        try:
            from contest.models import Contest
            from problem.models import Problem
            contest = Contest.objects.get(id=contest_id)
        except Contest.DoesNotExist:
            return self.error("Contest not found")
        
        # Get all contest problems
        problems = Problem.objects.filter(contest_id=contest_id, visible=True).order_by("_id")
        problem_ids = [p.id for p in problems]
        
        # Get all submissions for this contest
        all_submissions = Submission.objects.filter(contest_id=contest_id)
        
        # 1. SUMMARY STATISTICS
        participants = all_submissions.values('user_id').distinct().count()
        total_submissions = all_submissions.count()
        
        # Get user statistics (for top scorer and most active)
        user_stats = all_submissions.values('user_id', 'username').annotate(
            total_score=Sum('statistic_info__score'),
            attempt_count=Count('id'),
            solved_count=Count('id', filter=models.Q(result=JudgeStatus.ACCEPTED))
        ).order_by('-total_score')
        
        top_scorer = user_stats.first() if user_stats else None
        most_active = max(user_stats, key=lambda x: x['attempt_count']) if user_stats else None
        
        avg_score = user_stats.aggregate(Avg('total_score'))['total_score__avg'] or 0
        users_with_solution = sum(1 for u in user_stats if u['solved_count'] > 0)
        completion_rate = (users_with_solution / participants * 100) if participants > 0 else 0
        
        summary = {
            "total_participants": participants,
            "total_submissions": total_submissions,
            "top_scorer": {
                "username": top_scorer['username'],
                "score": top_scorer['total_score'] or 0
            } if top_scorer else None,
            "most_active": {
                "username": most_active['username'],
                "attempts": most_active['attempt_count']
            } if most_active else None,
            "average_score": round(avg_score, 2),
            "completion_rate": round(completion_rate, 2)
        }
        
        # 2. PROBLEM-LEVEL STATISTICS
        problem_stats = []
        for problem in problems:
            prob_subs = all_submissions.filter(problem_id=problem.id)
            total = prob_subs.count()
            ac_count = prob_subs.filter(result=JudgeStatus.ACCEPTED).count()
            ac_rate = (ac_count / total * 100) if total > 0 else 0
            
            # First blood (first AC)
            first_ac = prob_subs.filter(result=JudgeStatus.ACCEPTED).order_by('create_time').first()
            first_blood = None
            if first_ac:
                time_diff = (first_ac.create_time - contest.start_time).total_seconds() / 60
                first_blood = {
                    "username": first_ac.username,
                    "time_minutes": round(time_diff, 1)
                }
            
            # Average attempts before AC
            ac_users = prob_subs.filter(result=JudgeStatus.ACCEPTED).values('user_id').distinct()
            avg_attempts = 0
            if ac_users:
                attempt_counts = []
                for user_data in ac_users:
                    user_attempts = prob_subs.filter(
                        user_id=user_data['user_id']
                    ).order_by('create_time').count()
                    attempt_counts.append(user_attempts)
                avg_attempts = sum(attempt_counts) / len(attempt_counts) if attempt_counts else 0
            
            # Submission breakdown
            wa_count = prob_subs.filter(result=JudgeStatus.WRONG_ANSWER).count()
            tle_count = prob_subs.filter(result=JudgeStatus.CPU_TIME_LIMIT_EXCEEDED).count()
            mle_count = prob_subs.filter(result=JudgeStatus.MEMORY_LIMIT_EXCEEDED).count()
            re_count = prob_subs.filter(result=JudgeStatus.RUNTIME_ERROR).count()
            
            problem_stats.append({
                "problem_id": problem._id,
                "title": problem.title,
                "ac_rate": round(ac_rate, 2),
                "first_blood": first_blood,
                "avg_attempts": round(avg_attempts, 2),
                "breakdown": {
                    "AC": ac_count,
                    "WA": wa_count,
                    "TLE": tle_count,
                    "MLE": mle_count,
                    "RE": re_count,
                    "total": total
                }
            })
        
        # 3. PARTICIPANT LEADERBOARD
        # Prefetch contest attempts to get flagging info
        from contest.models import ContestAttempt
        attempts = ContestAttempt.objects.filter(contest_id=contest_id)
        attempt_map = {a.user_id: a for a in attempts}

        leaderboard = []
        for idx, user in enumerate(user_stats, 1):
            user_problems = []
            
            for problem in problems:
                user_prob_subs = all_submissions.filter(
                    user_id=user['user_id'],
                    problem_id=problem.id
                ).order_by('create_time')
                
                total_attempts = user_prob_subs.count()
                
                if total_attempts == 0:
                    status = "skipped"
                    attempts = 0
                    time_spent = 0
                else:
                    ac_sub = user_prob_subs.filter(result=JudgeStatus.ACCEPTED).first()
                    if ac_sub:
                        status = "solved"
                        attempts = user_prob_subs.filter(
                            create_time__lte=ac_sub.create_time
                        ).count()
                        time_diff = (ac_sub.create_time - contest.start_time).total_seconds() / 60
                        time_spent = round(time_diff, 1)
                    else:
                        status = "attempted"
                        attempts = total_attempts
                        last_sub = user_prob_subs.last()
                        time_diff = (last_sub.create_time - contest.start_time).total_seconds() / 60
                        time_spent = round(time_diff, 1)
                
                user_problems.append({
                    "problem_id": problem._id,
                    "status": status,
                    "attempts": attempts,
                    "time_spent": time_spent
                })
            
            # Get attempt info
            attempt = attempt_map.get(user['user_id'])
            
            leaderboard.append({
                "rank": idx,
                "username": user['username'],
                "user_id": user['user_id'],
                "score": user['total_score'] or 0,
                "solved": user['solved_count'],
                "problems": user_problems,
                # New fields for Admin Monitor
                "flagged": attempt.flagged if attempt else False,
                "flagged_reason": attempt.flagged_reason if attempt else None,
                "fullscreen_exit_count": attempt.fullscreen_exit_count if attempt else 0,
                "reallow_count": attempt.reallow_count if attempt else 0
            })
        
        return self.success({
            "contest": {
                "id": contest.id,
                "title": contest.title,
                "start_time": contest.start_time,
                "end_time": contest.end_time
            },
            "summary": summary,
            "problem_stats": problem_stats,
            "leaderboard": leaderboard
        })
