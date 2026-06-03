# Student Report Card API Views
# This file contains all the API endpoints for the Student Report Card feature

import os
import re
import csv
from datetime import datetime, timedelta
from collections import defaultdict

from django.db import transaction, IntegrityError, models
from django.db.models import Q, Count, Sum, Avg, Case, When, F, IntegerField, FloatField
from django.http import HttpResponse, FileResponse
from django.utils import timezone
from django.conf import settings

from utils.api import APIView, validate_serializer
from utils.shortcuts import rand_str
from account.decorators import super_admin_required, admin_role_required, ensure_created_by
from account.models import AdminType, User, UserProfile
from account.models_report import StudentActivity, HealthAlert
from problem.models import Problem, ProblemTag
from submission.models import Submission, JudgeStatus
from contest.models import Contest, ACMContestRank, OIContestRank


class StudentReportCardAPI(APIView):
    """
    Comprehensive student report card API
    Returns all analytics data for a single student
    """
    
    @admin_role_required
    def get(self, request, username):
        """Generate comprehensive student report card"""
        try:
            user = User.objects.select_related('userprofile').get(username=username)
        except User.DoesNotExist:
            return self.error("Student not found")
        
        profile, _ = UserProfile.objects.get_or_create(user=user)
        
        # Build comprehensive report
        data = {
            'student': self._get_student_info(user, profile),
            'overview': self._get_overview_stats(user, profile),
            'contest_performance': self._get_contest_performance(user),
            'problem_analytics': self._get_problem_analytics(user, profile),
            'time_analytics': self._get_time_analytics(user),
            'timeline': self._get_timeline(user),
            'health_alerts': self._get_health_alerts(user),
            'comparative': self._get_comparative_stats(user, profile)
        }
        
        return self.success(data)

    
    def _get_student_info(self, user, profile):
        """Get basic student information"""
        active_days = (timezone.now().date() - user.create_time.date()).days
        
        return {
            'id': user.id,
            'username': user.username,
            'real_name': profile.real_name or user.username,
            'email': user.email,
            'avatar': profile.avatar,
            'joined_date': user.create_time.isoformat(),
            'active_days': active_days,
            'current_streak': profile.current_streak,
            'longest_streak': profile.longest_streak,
            'last_activity': profile.last_activity_date.isoformat() if profile.last_activity_date else None
        }
    
    def _get_overview_stats(self, user, profile):
        """Calculate overview statistics"""
        total_submissions = profile.submission_number
        accepted= profile.accepted_number
        
        acceptance_rate = (accepted / total_submissions * 100) if total_submissions > 0 else 0
        
        # Contest participation count
        contest_count = Submission.objects.filter(
            user_id=user.id,
            contest__isnull=False
        ).values('contest').distinct().count()
        
        # Total available problems
        total_problems = Problem.objects.filter(visible=True).count()
        
        # Calculate percentile rank
        all_users = UserProfile.objects.filter(
            user__admin_type=AdminType.REGULAR_USER
        ).order_by('-accepted_number')
        
        user_rank = 1
        for idx, up in enumerate(all_users, 1):
            if up.id == profile.id:
                user_rank = idx
                break
        
        total_users = all_users.count()
        percentile = (1 - user_rank / total_users) * 100 if total_users > 0 else 0
        
        return {
            'problems_solved': accepted,
            'total_problems': total_problems,
            'acceptance_rate': round(acceptance_rate, 2),
            'total_submissions': total_submissions,
            'contest_participation': contest_count,
            'rank_percentile': round(percentile, 1),
            'global_rank': user_rank,
            'total_users': total_users
        }
    
    def _get_contest_performance(self, user):
        """Get contest participation and performance data"""
        # Get contests user participated in
        contest_submissions = Submission.objects.filter(
            user_id=user.id,
            contest__isnull=False
        ).values('contest').distinct()
        
        contest_ids = [c['contest'] for c in contest_submissions]
        contests_data = []
        ranks = []
        
        for contest_id in contest_ids:
            try:
                contest = Contest.objects.get(id=contest_id)
            except Contest.DoesNotExist:
                continue
            
            # Get rank
            rank_obj = None
            if contest.rule_type == 'ACM':
                rank_obj = ACMContestRank.objects.filter(
                    contest=contest, user=user
                ).first()
            else:
                rank_obj = OIContestRank.objects.filter(
                    contest=contest, user=user
                ).first()
            
            if rank_obj:
                # Problems solved in this contest
                problems_solved = Submission.objects.filter(
                    user_id=user.id,
                    contest=contest,
                    result=JudgeStatus.ACCEPTED
                ).values('problem').distinct().count()
                
                # Total participants
                if contest.rule_type == 'ACM':
                    total_participants = ACMContestRank.objects.filter(contest=contest).count()
                else:
                    total_participants = OIContestRank.objects.filter(contest=contest).count()
                
                rank_value = getattr(rank_obj, 'rank', 0) or 0
                score = getattr(rank_obj, 'total_score', 0) or getattr(rank_obj, 'accepted_number', 0)
                
                contests_data.append({
                    'contest_id': contest.id,
                    'title': contest.title,
                    'date': contest.start_time.date().isoformat(),
                    'rank': rank_value,
                    'total_participants': total_participants,
                    'problems_solved': problems_solved,
                    'score': score,
                })
                
                if rank_value > 0:
                    ranks.append(rank_value)
        
        avg_rank = sum(ranks) / len(ranks) if ranks else 0
        best_rank = min(ranks) if ranks else 0
        rank_trend = ranks[-5:] if len(ranks) >= 5 else ranks
        
        return {
            'contests': sorted(contests_data, key=lambda x: x['date'], reverse=True),
            'average_rank': round(avg_rank, 1),
            'best_rank': best_rank,
            'rank_trend': rank_trend,
            'total_contests': len(contests_data)
        }
    
    def _get_problem_analytics(self, user, profile):
        """Analyze problem-solving patterns"""
        # By difficulty
        difficulties = {
            'Easy': {'solved': 0, 'total': 0, 'accuracy': 0},
            'Medium': {'solved': 0, 'total': 0, 'accuracy': 0},
            'Hard': {'solved': 0, 'total': 0, 'accuracy': 0}
        }
        
        # Map database difficulty values to display names
        difficulty_map = {'Low': 'Easy', 'Mid': 'Medium', 'High': 'Hard'}
        
        for db_diff, display_diff in difficulty_map.items():
            diff_problems = Problem.objects.filter(difficulty=db_diff, visible=True)
            total = diff_problems.count()
            
            # Get solved problems in this difficulty
            # Note: acm_problems_status stores _id (string), not id (int)
            solved_problem_ids = list(profile.acm_problems_status.get('problems', {}).keys())
            solved_in_diff = diff_problems.filter(_id__in=solved_problem_ids).count()
            
            # Calculate accuracy (submissions vs accepted)
            total_subs = Submission.objects.filter(
                user_id=user.id,
                problem__difficulty=db_diff,
                problem__visible=True
            ).count()
            
            accepted_subs = Submission.objects.filter(
                user_id=user.id,
                problem__difficulty=db_diff,
                problem__visible=True,
                result=JudgeStatus.ACCEPTED
            ).count()
            
            accuracy = (accepted_subs / total_subs * 100) if total_subs > 0 else 0
            
            difficulties[display_diff] = {
                'solved': solved_in_diff,
                'total': total,
                'accuracy': round(accuracy, 1)
            }
        
        # Language preference
        language_counts = Submission.objects.filter(user_id=user.id).values('language').annotate(
            count=Count('id')
        ).order_by('-count')
        
        total_subs = sum([l['count'] for l in language_counts])
        languages = [{
            'language': l['language'],
            'count': l['count'],
            'percentage': round(l['count'] / total_subs * 100, 1) if total_subs > 0 else 0
        } for l in language_counts]
        
        # Recent submissions
        recent = Submission.objects.filter(user_id=user.id).select_related('problem').order_by('-create_time')[:10]
        recent_subs = [{
            'problem_id': s.problem._id,
            'problem_title': s.problem.title,
            'result': s.result,
            'language': s.language,
            'time': s.create_time.isoformat(),
            'difficulty': s.problem.difficulty
        } for s in recent]
        
        return {
            'by_difficulty': difficulties,
            'language_preference': languages,
            'recent_submissions': recent_subs
        }
    
    def _get_time_analytics(self, user):
        """Calculate time-based submission patterns"""
        # Heatmap data (last 365 days)
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=365)
        
        # Get daily submission counts
        daily_counts = Submission.objects.filter(
            user_id=user.id,
            create_time__date__gte=start_date,
            create_time__date__lte=end_date
        ).extra(
            select={'date': 'DATE(create_time)'}
        ).values('date').annotate(count=Count('id'))
        
        heatmap = {str(dc['date']): dc['count'] for dc in daily_counts}
        
        # Peak hours
        hour_counts = Submission.objects.filter(user_id=user.id).extra(
            select={'hour': 'EXTRACT(hour FROM create_time)'}
        ).values('hour').annotate(count=Count('id')).order_by('-count')[:5]
        
        peak_hours = [{'hour': int(h['hour']), 'submissions': h['count']} for h in hour_counts]
        
        # Weekly trend (last 7 days)
        weekly = []
        for i in range(7):
            date = end_date - timedelta(days=6-i)
            count = Submission.objects.filter(
                user_id=user.id,
                create_time__date=date
            ).count()
            weekly.append(count)
        
        # Monthly submissions for last 6 months
        monthly = {}
        for i in range(6):
            month_date = end_date - timedelta(days=30 * i)
            month_key = month_date.strftime('%Y-%m')
            count = Submission.objects.filter(
                user_id=user.id,
                create_time__year=month_date.year,
                create_time__month=month_date.month
            ).count()
            monthly[month_key] = count
        
        return {
            'submission_heatmap': heatmap,
            'peak_hours': peak_hours,
            'weekly_trend': weekly,
            'monthly_submissions': monthly
        }
    
    def _get_timeline(self, user):
        """Get chronological student activity milestones"""
        activities = StudentActivity.objects.filter(user=user).order_by('-timestamp')[:20]
        
        return [{
            'date': a.timestamp.date().isoformat(),
            'type': a.activity_type,
            'title': a.get_activity_type_display(),
            'description': a.description,
            'icon': self._get_activity_icon(a.activity_type),
            'metadata': a.metadata
        } for a in activities]
    
    def _get_health_alerts(self, user):
        """Get current health alerts for student"""
        alerts = HealthAlert.objects.filter(
            user=user,
            acknowledged=False
        ).order_by('-created_at')[:10]
        
        return [{
            'id': a.id,
            'severity': a.severity,
            'type': a.alert_type,
            'message': a.message,
            'details': a.details,
            'created_at': a.created_at.isoformat(),
            'acknowledged': a.acknowledged
        } for a in alerts]
    
    def _get_comparative_stats(self, user, profile):
        """Compare with class average"""
        # Calculate class averages (regular users only)
        class_stats = UserProfile.objects.filter(
            user__admin_type=AdminType.REGULAR_USER
        ).aggregate(
            avg_problems=Avg('accepted_number'),
            avg_submissions=Avg('submission_number')
        )
        
        # Calculate average acceptance rate across all users
        all_profiles = UserProfile.objects.filter(
            user__admin_type=AdminType.REGULAR_USER,
            submission_number__gt=0
        )
        
        acceptance_rates = []
        for up in all_profiles:
            if up.submission_number > 0:
                rate = (up.accepted_number / up.submission_number) * 100
                acceptance_rates.append(rate)
        
        avg_acceptance = sum(acceptance_rates) / len(acceptance_rates) if acceptance_rates else 0
        
        # Get average contest participation
        # First get all regular user IDs
        regular_user_ids = User.objects.filter(admin_type=AdminType.REGULAR_USER).values_list('id', flat=True)
        
        # Then calculate contest participation for those users
        avg_contest_participation = Submission.objects.filter(
            contest__isnull=False,
            user_id__in=regular_user_ids
        ).values('user_id').annotate(
            contest_count=Count('contest', distinct=True)
        ).aggregate(avg=Avg('contest_count'))['avg'] or 0
        
        return {
            'class_average': {
                'problems_solved': round(class_stats['avg_problems'] or 0),
                'acceptance_rate': round(avg_acceptance, 1),
                'contest_participation': round(avg_contest_participation, 1)
            }
        }
    
    def _get_activity_icon(self, activity_type):
        """Map activity type to emoji icon"""
        icons = {
            'FIRST_SUBMISSION': '🎯',
            'MILESTONE_10': '🎉',
            'MILESTONE_50': '🎊',
            'MILESTONE_100': '🏆',
            'MILESTONE_200': '👑',
            'CONTEST_FIRST': '🚀',
            'CONTEST_WIN': '👑',
            'CONTEST_TOP10': '⭐',
            'CONTEST_TOP3': '🥇',
            'STREAK_7': '🔥',
            'STREAK_30': '💯',
            'STREAK_100': '⚡',
            'INACTIVITY_7': '⚠️',
            'INACTIVITY_14': '⚠️',
            'INACTIVITY_30': '❌',
            'ACCURACY_DECLINE': '📉',
            'ACCURACY_IMPROVE': '📈',
        }
        return icons.get(activity_type, '📌')


class StudentSearchAPI(APIView):
    """Search for students by name or username"""
    
    @admin_role_required
    def get(self, request):
        query = request.GET.get('q', '').strip()
        if not query:
            return self.success([])
        
        users = User.objects.filter(
            Q(username__icontains=query) | Q(userprofile__real_name__icontains=query),
            admin_type=AdminType.REGULAR_USER
        ).select_related('userprofile')[:10]
        
        results = []
        for u in users:
            profile, _ = UserProfile.objects.get_or_create(user=u)
            results.append({
                'username': u.username,
                'real_name': profile.real_name or u.username,
                'avatar': profile.avatar,
                'problems_solved': profile.accepted_number
            })
        
        return self.success(results)


class AcknowledgeAlertAPI(APIView):
    """Acknowledge a health alert"""
    
    @admin_role_required
    def post(self, request, alert_id):
        try:
            alert = HealthAlert.objects.get(id=alert_id)
            alert.acknowledge(admin_user=request.user)
            return self.success("Alert acknowledged")
        except HealthAlert.DoesNotExist:
            return self.error("Alert not found")
