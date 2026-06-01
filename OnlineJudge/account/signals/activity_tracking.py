"""
Automatic Student Activity Tracking via Django Signals

This module automatically tracks student activities and creates StudentActivity 
records when certain events occur (submissions, problem solving, contests, etc.)
"""

from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from datetime import timedelta

from submission.models import Submission, JudgeStatus
from account.models import User, UserProfile
from account.models_report import StudentActivity
from contest.models import ACMContestRank, OIContestRank


@receiver(post_save, sender=Submission)
def track_submission_activities(sender, instance, created, **kwargs):
    """Track activities related to submissions"""
    if not created:
        return
    
    try:
        user = User.objects.get(id=instance.user_id)
        profile = user.userprofile
    except (User.DoesNotExist, UserProfile.DoesNotExist):
        return
    
    # First submission ever
    if profile.submission_number == 1:
        StudentActivity.objects.create(
            user=user,
            activity_type='first_submission',
            description=f'Made their very first submission!',
            metadata={'problem': instance.problem.title}
        )
    
    # Only track accepted submissions
    if instance.result != JudgeStatus.ACCEPTED:
        return
    
    # Check if this is first AC for this problem
    previous_ac = Submission.objects.filter(
        user_id=user.id,
        problem=instance.problem,
        result=JudgeStatus.ACCEPTED,
        create_time__lt=instance.create_time
    ).exists()
    
    if not previous_ac:
        # Problem solved
        StudentActivity.objects.create(
            user=user,
            activity_type='problem_solved',
            description=f'Solved "{instance.problem.title}"',
            metadata={
                'problem_id': instance.problem._id,
                'difficulty': instance.problem.difficulty,
                'language': instance.language
            }
        )
        
        # Check for hard problem achievement
        if instance.problem.difficulty == 'High':
            StudentActivity.objects.create(
                user=user,
                activity_type='hard_problem',
                description=f'Conquered hard problem "{instance.problem.title}"!',
                metadata={'problem_id': instance.problem._id}
            )
        
        # Check milestones
        solved_count = profile.accepted_number
        if solved_count == 10:
            StudentActivity.objects.create(
                user=user,
                activity_type='milestone_10',
                description='Reached milestone: 10 problems solved! 🎉'
            )
        elif solved_count == 50:
            StudentActivity.objects.create(
                user=user,
                activity_type='milestone_50',
                description='Reached milestone: 50 problems solved! 🎯'
            )
        elif solved_count == 100:
            StudentActivity.objects.create(
                user=user,
                activity_type='milestone_100',
                description='Reached milestone: 100 problems solved! 🏆'
            )
    
    # Check for new language
    previous_language_use = Submission.objects.filter(
        user_id=user.id,
        language=instance.language,
        create_time__lt=instance.create_time
    ).exists()
    
    if not previous_language_use:
        StudentActivity.objects.create(
            user=user,
            activity_type='new_language',
            description=f'First submission in {instance.language}!',
            metadata={'language': instance.language}
        )
    
    # Check for speed solve (AC within 5 minutes of problem being attempted)
    first_attempt = Submission.objects.filter(
        user_id=user.id,
        problem=instance.problem
    ).order_by('create_time').first()
    
    if first_attempt and (instance.create_time - first_attempt.create_time).total_seconds() < 300:
        StudentActivity.objects.create(
            user=user,
            activity_type='speed_solve',
            description=f'Lightning fast! Solved "{instance.problem.title}" in under 5 minutes! ⚡',
            metadata={'problem_id': instance.problem._id}
        )


@receiver(post_save, sender=ACMContestRank)
@receiver(post_save, sender=OIContestRank)
def track_contest_activities(sender, instance, **kwargs):
    """Track contest-related activities"""
    try:
        user = instance.user
        contest = instance.contest
        rank = instance.rank
    except Exception:
        return
    
    # Don't create duplicate "joined" activities
    already_joined = StudentActivity.objects.filter(
        user=user,
        activity_type='contest_joined',
        metadata__contest_id=contest.id
    ).exists()
    
    if not already_joined:
        StudentActivity.objects.create(
            user=user,
            activity_type='contest_joined',
            description=f'Joined contest: {contest.title}',
            metadata={'contest_id': contest.id}
        )
    
    # Track rankings (only if rank is set and > 0)
    if rank and rank > 0:
        if rank == 1:
            if not StudentActivity.objects.filter(user=user, activity_type='CONTEST_WIN', metadata__contest_id=instance.contest.id).exists():
                StudentActivity.objects.create(
                    user=user,
                    activity_type='CONTEST_WIN',
                    description=f"Won the contest: {instance.contest.title}",
                    metadata={'contest_id': instance.contest.id}
                )
        elif rank <= 3:
            if not StudentActivity.objects.filter(user=user, activity_type='CONTEST_TOP3', metadata__contest_id=instance.contest.id).exists():
                StudentActivity.objects.create(
                    user=user,
                    activity_type='CONTEST_TOP3',
                    description=f"Finished in Top 3: {instance.contest.title}",
                    metadata={'contest_id': instance.contest.id}
                )
        
        # Check for perfect score
        if hasattr(instance, 'total_score'):
            # Get max possible score for this contest
            problem_count = contest.problem.count() if hasattr(contest, 'problem') else 0
            if problem_count > 0 and instance.total_score == problem_count * 100:
                activity_type = 'perfect_score'
                if not StudentActivity.objects.filter(user=user, activity_type=activity_type, metadata__contest_id=instance.contest.id).exists():
                    StudentActivity.objects.create(
                        user=user,
                        activity_type=activity_type,
                        description=f"Got a perfect score in {instance.contest.title}! 💯",
                        metadata={'contest_id': instance.contest.id}
                    )
