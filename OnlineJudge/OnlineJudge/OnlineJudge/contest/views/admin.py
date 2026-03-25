import copy
import csv
import io
import json
import os
import zipfile
from datetime import timedelta
from ipaddress import ip_network

import dateutil.parser
from django.http import FileResponse, HttpResponse
from django.utils.timezone import now
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from account.decorators import check_contest_permission, ensure_created_by
from account.models import User
from account.models_activity import AdminActivityLog
from submission.models import Submission, JudgeStatus
from utils.api import APIView, validate_serializer
from utils.cache import cache
from utils.constants import CacheKey, ContestRuleType
from utils.shortcuts import rand_str
from utils.mail import send_contest_result_email
from utils.tasks import delete_files
from ..models import Contest, ContestAnnouncement, ContestType, ACMContestRank, OIContestRank, ContestAttempt, ContestAttemptProblemStat, ContestUserTimeExtension
from ..serializers import (ContestAnnouncementSerializer, ContestAdminSerializer,
                           CreateContestSerializer, CreateContestAnnouncementSerializer,
                           EditContestSerializer, EditContestAnnouncementSerializer,
                           ACMContesHelperSerializer, ContestTimeExtensionSerializer,
                           CreateTimeExtensionSerializer, ContestProctorPulseSerializer)


def broadcast_contest_notification(contest):
    """Notify all users about new contest"""
    from notification.models import Notification
    from notification.serializers import NotificationSerializer
    
    # Get all active users
    users = User.objects.filter(is_disabled=False)
    channel_layer = get_channel_layer()
    
    for user in users:
        notification = Notification.objects.create(
            recipient=user,
            notification_type='contest_scheduled',
            message=f'New contest "{contest.title}" scheduled for {contest.start_time.strftime("%b %d, %Y at %I:%M %p")}',
            contest=contest
        )
        
        serializer = NotificationSerializer(notification)
        async_to_sync(channel_layer.group_send)(
            f'notifications_{user.id}',
            {
                'type': 'new_notification',
                'data': serializer.data
            }
        )


class ContestAPI(APIView):
    @validate_serializer(CreateContestSerializer)
    def post(self, request):
        data = request.data
        data["start_time"] = dateutil.parser.parse(data["start_time"])
        data["end_time"] = dateutil.parser.parse(data["end_time"])
        data["created_by"] = request.user
        if data["end_time"] <= data["start_time"]:
            return self.error("Start time must occur earlier than end time")
        if data.get("password") and data["password"] == "":
            data["password"] = None
        for ip_range in data["allowed_ip_ranges"]:
            try:
                ip_network(ip_range, strict=False)
            except ValueError:
                return self.error(f"{ip_range} is not a valid cidr network")
        contest = Contest.objects.create(**data)
        
        # Log contest creation
        AdminActivityLog.log(
            request=request,
            action='CREATE',
            resource_type='Contest',
            resource_id=contest.id,
            resource_name=contest.title,
            details={'rule_type': contest.rule_type, 'visible': contest.visible}
        )
        
        # Notify all users about the new contest
        if contest.visible:
            broadcast_contest_notification(contest)
        
        return self.success(ContestAdminSerializer(contest).data)

    @validate_serializer(EditContestSerializer)
    def put(self, request):
        data = request.data
        try:
            contest = Contest.objects.get(id=data.pop("id"))
            ensure_created_by(contest, request.user)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        data["start_time"] = dateutil.parser.parse(data["start_time"])
        data["end_time"] = dateutil.parser.parse(data["end_time"])
        if data["end_time"] <= data["start_time"]:
            return self.error("Start time must occur earlier than end time")
        if not data.get("password"):
            data["password"] = None
        for ip_range in data["allowed_ip_ranges"]:
            try:
                ip_network(ip_range, strict=False)
            except ValueError:
                return self.error(f"{ip_range} is not a valid cidr network")
        if not contest.real_time_rank and data.get("real_time_rank"):
            cache_key = f"{CacheKey.contest_rank_cache}:{contest.id}"
            cache.delete(cache_key)

        for k, v in data.items():
            setattr(contest, k, v)
        contest.save()
        
        # Log contest update
        AdminActivityLog.log(
            request=request,
            action='UPDATE',
            resource_type='Contest',
            resource_id=contest.id,
            resource_name=contest.title,
            details={'modified_fields': list(data.keys())}
        )
        
        return self.success(ContestAdminSerializer(contest).data)

    def get(self, request):
        contest_id = request.GET.get("id")
        if contest_id:
            try:
                contest = Contest.objects.get(id=contest_id)
                ensure_created_by(contest, request.user)
                return self.success(ContestAdminSerializer(contest).data)
            except Contest.DoesNotExist:
                return self.error("Contest does not exist")

        contests = Contest.objects.all().order_by("-create_time")
        # Allow all Admins to see all contests
        if False:
            contests = contests.filter(created_by=request.user)

        keyword = request.GET.get("keyword")
        if keyword:
            contests = contests.filter(title__contains=keyword)
        return self.success(self.paginate_data(request, contests, ContestAdminSerializer))


class ContestAnnouncementAPI(APIView):
    @validate_serializer(CreateContestAnnouncementSerializer)
    def post(self, request):
        """
        Create one contest_announcement.
        """
        data = request.data
        try:
            contest = Contest.objects.get(id=data.pop("contest_id"))
            ensure_created_by(contest, request.user)
            data["contest"] = contest
            data["created_by"] = request.user
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        announcement = ContestAnnouncement.objects.create(**data)
        return self.success(ContestAnnouncementSerializer(announcement).data)

    @validate_serializer(EditContestAnnouncementSerializer)
    def put(self, request):
        """
        update contest_announcement
        """
        data = request.data
        try:
            contest_announcement = ContestAnnouncement.objects.get(id=data.pop("id"))
            ensure_created_by(contest_announcement, request.user)
        except ContestAnnouncement.DoesNotExist:
            return self.error("Contest announcement does not exist")
        for k, v in data.items():
            setattr(contest_announcement, k, v)
        contest_announcement.save()
        return self.success()

    def delete(self, request):
        """
        Delete one contest_announcement.
        """
        contest_announcement_id = request.GET.get("id")
        if contest_announcement_id:
            if request.user.is_admin():
                ContestAnnouncement.objects.filter(id=contest_announcement_id,
                                                   contest__created_by=request.user).delete()
            else:
                ContestAnnouncement.objects.filter(id=contest_announcement_id).delete()
        return self.success()

    def get(self, request):
        """
        Get one contest_announcement or contest_announcement list.
        """
        contest_announcement_id = request.GET.get("id")
        if contest_announcement_id:
            try:
                contest_announcement = ContestAnnouncement.objects.get(id=contest_announcement_id)
                ensure_created_by(contest_announcement, request.user)
                return self.success(ContestAnnouncementSerializer(contest_announcement).data)
            except ContestAnnouncement.DoesNotExist:
                return self.error("Contest announcement does not exist")

        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Parameter error")
        contest_announcements = ContestAnnouncement.objects.filter(contest_id=contest_id)
        if request.user.is_admin():
            contest_announcements = contest_announcements.filter(created_by=request.user)
        keyword = request.GET.get("keyword")
        if keyword:
            contest_announcements = contest_announcements.filter(title__contains=keyword)
        return self.success(ContestAnnouncementSerializer(contest_announcements, many=True).data)


class ACMContestHelper(APIView):
    @check_contest_permission(check_type="ranks")
    def get(self, request):
        ranks = ACMContestRank.objects.filter(contest=self.contest, accepted_number__gt=0) \
            .values("id", "user__username", "user__userprofile__real_name", "submission_info")
        results = []
        for rank in ranks:
            for problem_id, info in rank["submission_info"].items():
                if info["is_ac"]:
                    results.append({
                        "id": rank["id"],
                        "username": rank["user__username"],
                        "real_name": rank["user__userprofile__real_name"],
                        "problem_id": problem_id,
                        "ac_info": info,
                        "checked": info.get("checked", False)
                    })
        results.sort(key=lambda x: -x["ac_info"]["ac_time"])
        return self.success(results)

    @check_contest_permission(check_type="ranks")
    @validate_serializer(ACMContesHelperSerializer)
    def put(self, request):
        data = request.data
        try:
            rank = ACMContestRank.objects.get(pk=data["rank_id"])
        except ACMContestRank.DoesNotExist:
            return self.error("Rank id does not exist")
        problem_rank_status = rank.submission_info.get(data["problem_id"])
        if not problem_rank_status:
            return self.error("Problem id does not exist")
        problem_rank_status["checked"] = data["checked"]
        rank.save(update_fields=("submission_info",))
        return self.success()


class DownloadContestSubmissions(APIView):
    def _dump_submissions(self, contest, exclude_admin=True):
        problem_ids = contest.problem_set.all().values_list("id", "_id")
        id2display_id = {k[0]: k[1] for k in problem_ids}
        ac_map = {k[0]: False for k in problem_ids}
        submissions = Submission.objects.filter(contest=contest, result=JudgeStatus.ACCEPTED).order_by("-create_time")
        user_ids = submissions.values_list("user_id", flat=True)
        users = User.objects.filter(id__in=user_ids)
        path = f"/tmp/{rand_str()}.zip"
        with zipfile.ZipFile(path, "w") as zip_file:
            for user in users:
                if user.is_admin_role() and exclude_admin:
                    continue
                user_ac_map = copy.deepcopy(ac_map)
                user_submissions = submissions.filter(user_id=user.id)
                for submission in user_submissions:
                    problem_id = submission.problem_id
                    if user_ac_map[problem_id]:
                        continue
                    file_name = f"{user.username}_{id2display_id[submission.problem_id]}.txt"
                    compression = zipfile.ZIP_DEFLATED
                    zip_file.writestr(zinfo_or_arcname=f"{file_name}",
                                      data=submission.code,
                                      compress_type=compression)
                    user_ac_map[problem_id] = True
        return path

    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Parameter error")
        try:
            contest = Contest.objects.get(id=contest_id)
            ensure_created_by(contest, request.user)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")

        exclude_admin = request.GET.get("exclude_admin") == "1"
        zip_path = self._dump_submissions(contest, exclude_admin)
        delete_files.send_with_options(args=(zip_path,), delay=300_000)
        resp = FileResponse(open(zip_path, "rb"))
        resp["Content-Type"] = "application/zip"
        resp["Content-Disposition"] = f"attachment;filename={os.path.basename(zip_path)}"
        return resp


class SendContestResultEmailAPI(APIView):
    @check_contest_permission(check_type="edit")
    def post(self, request):
        contest = self.contest
        # Find participants via ContestAttempt
        attempts = ContestAttempt.objects.filter(contest=contest, started=True).select_related("user")
        if not attempts.exists():
            return self.success("No attempts found for this contest")

        # Build per-user problem stats and send emails
        sent = 0
        for attempt in attempts:
            # get stats
            stats = ContestAttemptProblemStat.objects.filter(attempt=attempt)
            problem_stats = [
                {
                    "problem_id": s.problem_id,
                    "attempts": s.attempts,
                    "best_result": s.best_result,
                    "passed_cases": s.passed_cases,
                    "total_cases": s.total_cases,
                    "score": s.score,
                }
                for s in stats
            ]
            try:
                send_contest_result_email(attempt.user, contest, attempt, problem_stats)
                sent += 1
            except Exception:
                # continue sending others even if one fails
                pass
        return self.success({"sent": sent, "total": attempts.count()})


class RemoveContestUserAPI(APIView):
    @check_contest_permission(check_type="edit")
    def post(self, request):
        contest_id = request.data.get("contest_id")
        user_id = request.data.get("user_id")
        if not contest_id or not user_id:
            return self.error("Parameter error")
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return self.error("User does not exist")
            
        # Delete rank
        ACMContestRank.objects.filter(contest=self.contest, user=user).delete()
        OIContestRank.objects.filter(contest=self.contest, user=user).delete()
        
        # Delete attempts
        ContestAttempt.objects.filter(contest=self.contest, user=user).delete()
        
        # We don't delete submissions by default as they might be needed for record
        # but the user will no longer appear in the leaderboard
        
        return self.success()


class ReallowContestUserAPI(APIView):
    @check_contest_permission(check_type="edit")
    def post(self, request):
        contest_id = request.data.get("contest_id")
        user_id = request.data.get("user_id")
        if not contest_id or not user_id:
            return self.error("Parameter error")

        try:
            # Find the latest attempt for this user in this contest
            attempt = ContestAttempt.objects.filter(contest=self.contest, user_id=user_id).order_by('-attempt_no').first()
            if not attempt:
                return self.error("No attempt found for this user")

            # Unflag and re-open
            # CRITICAL: We do NOT reset fullscreen_exit_count as per new requirements
            # We track re-allows instead
            attempt.flagged = False
            attempt.flagged_reason = None
            attempt.finished_at = None
            attempt.started = False
            
            # Increment re-allow count
            attempt.reallow_count = attempt.reallow_count + 1
            
            attempt.save()

            # Log the action
            AdminActivityLog.log(
                request=request,
                action='UPDATE',
                resource_type='ContestAttempt',
                resource_id=attempt.id,
                resource_name=f"{attempt.user.username} - Contest {self.contest.id}",
                details={
                    'action': 'reallow_user', 
                    'reallow_count': attempt.reallow_count,
                    'violations_maintained': attempt.fullscreen_exit_count
                }
            )

            return self.success()
        except Exception as e:
            return self.error(f"Failed to re-allow user: {str(e)}")




class ContestTimeExtensionAPI(APIView):
    """
    Grant extra time or clear penalty for individual users during a contest.
    Used when a user has technical issues, accidental submissions, or other problems.
    """
    
    @check_contest_permission(check_type="edit")
    def get(self, request):
        """Get all time extensions for a contest."""
        extensions = ContestUserTimeExtension.objects.filter(
            contest=self.contest
        ).select_related('user', 'granted_by')
        return self.success(ContestTimeExtensionSerializer(extensions, many=True).data)
    
    @check_contest_permission(check_type="edit")
    @validate_serializer(CreateTimeExtensionSerializer)
    def post(self, request):
        """Grant extra time or penalty clearing to a user."""
        data = request.data
        
        try:
            user = User.objects.get(id=data['user_id'])
        except User.DoesNotExist:
            return self.error("User does not exist")
        
        extra_minutes = data.get('extra_minutes', 0)
        penalty_cleared = data.get('penalty_cleared_minutes', 0)
        reason = data.get('reason', 'Admin granted extension')
        
        # Create or update time extension
        extension, created = ContestUserTimeExtension.objects.update_or_create(
            user=user,
            contest=self.contest,
            defaults={
                'extra_minutes': extra_minutes,
                'penalty_cleared_minutes': penalty_cleared,
                'reason': reason,
                'granted_by': request.user
            }
        )
        
        # If penalty is being cleared for ACM contest, adjust the rank
        if penalty_cleared > 0 and self.contest.rule_type == ContestRuleType.ACM:
            try:
                rank = ACMContestRank.objects.get(user=user, contest=self.contest)
                # Reduce total_time by penalty_cleared minutes (in seconds)
                rank.total_time = max(0, rank.total_time - (penalty_cleared * 60))
                rank.save()
            except ACMContestRank.DoesNotExist:
                pass
        
        # Log the action
        AdminActivityLog.log(
            request=request,
            action='CREATE' if created else 'UPDATE',
            resource_type='TimeExtension',
            resource_id=extension.id,
            resource_name=f"{user.username} - Contest {self.contest.id}",
            details={
                'extra_minutes': extra_minutes,
                'penalty_cleared_minutes': penalty_cleared,
                'reason': reason
            }
        )
        
        return self.success({
            'id': extension.id,
            'user': user.username,
            'extra_minutes': extension.extra_minutes,
            'penalty_cleared_minutes': extension.penalty_cleared_minutes,
            'created': created
        })
    
    @check_contest_permission(check_type="edit")
    def delete(self, request):
        """Remove a time extension."""
        extension_id = request.GET.get("id")
        if not extension_id:
            return self.error("Extension ID required")
        
        try:
            extension = ContestUserTimeExtension.objects.get(id=extension_id, contest=self.contest)
            extension.delete()
            return self.success()
        except ContestUserTimeExtension.DoesNotExist:
            return self.error("Extension not found")


class ContestBlackBoxAPI(APIView):
    """
    Generate and download complete contest audit trail (Black Box).
    Includes all submissions, violations, announcements, time extensions, and system data.
    
    Available to contest admins both DURING and AFTER contest ends.
    This is particularly useful for post-contest auditing and reporting.
    """
    
    @check_contest_permission(check_type="edit")
    def get(self, request):
        """Download contest black box in specified format. Works during and after contest."""
        format_type = request.GET.get("format", "zip")  # zip, json, csv
        
        contest = self.contest
        
        # Gather all data
        black_box = self._compile_black_box_data(contest)
        
        if format_type == "json":
            response = HttpResponse(
                json.dumps(black_box, indent=2, default=str),
                content_type='application/json'
            )
            response['Content-Disposition'] = f'attachment; filename="contest_{contest.id}_blackbox.json"'
            return response
        
        elif format_type == "csv":
            return self._generate_csv_response(black_box, contest)
        
        else:  # zip (default)
            return self._generate_zip_response(black_box, contest)
    
    def _compile_black_box_data(self, contest):
        """Compile all contest data into a dictionary."""
        
        # Contest Info
        contest_info = {
            "id": contest.id,
            "title": contest.title,
            "description": contest.description,
            "start_time": str(contest.start_time),
            "end_time": str(contest.end_time),
            "rule_type": contest.rule_type,
            "created_by": contest.created_by.username,
            "visible": contest.visible,
            "generated_at": str(now())
        }
        
        # Participants
        attempts = ContestAttempt.objects.filter(contest=contest).select_related('user')
        participants = []
        for attempt in attempts:
            participants.append({
                "user_id": attempt.user.id,
                "username": attempt.user.username,
                "real_name": getattr(attempt.user.userprofile, 'real_name', '') if hasattr(attempt.user, 'userprofile') else '',
                "attempt_no": attempt.attempt_no,
                "started": attempt.started,
                "started_at": str(attempt.started_at) if attempt.started_at else None,
                "finished_at": str(attempt.finished_at) if attempt.finished_at else None,
                "fullscreen_exit_count": attempt.fullscreen_exit_count,
                "violations": attempt.violations
            })
        
        # Submissions (note: Submission stores user_id/username directly, not as ForeignKey)
        submissions = Submission.objects.filter(contest=contest).select_related('problem')
        submission_data = []
        for sub in submissions:
            submission_data.append({
                "id": sub.id,
                "user_id": sub.user_id,
                "username": sub.username,
                "problem_id": sub.problem.id,
                "problem_display_id": sub.problem._id,
                "language": sub.language,
                "result": sub.result,
                "statistic_info": sub.statistic_info,
                "create_time": str(sub.create_time),
                "code_length": len(sub.code) if sub.code else 0,
                # Don't include full code in JSON for size, but include in ZIP
            })
        
        # Announcements
        announcements = ContestAnnouncement.objects.filter(contest=contest)
        announcement_data = [{
            "id": ann.id,
            "title": ann.title,
            "content": ann.content,
            "created_by": ann.created_by.username,
            "create_time": str(ann.create_time),
            "visible": ann.visible
        } for ann in announcements]
        
        # Time Extensions
        extensions = ContestUserTimeExtension.objects.filter(contest=contest).select_related('user', 'granted_by')
        extension_data = [{
            "user_id": ext.user.id,
            "username": ext.user.username,
            "extra_minutes": ext.extra_minutes,
            "penalty_cleared_minutes": ext.penalty_cleared_minutes,
            "reason": ext.reason,
            "granted_by": ext.granted_by.username if ext.granted_by else None,
            "granted_at": str(ext.granted_at)
        } for ext in extensions]
        
        # Rankings
        if contest.rule_type == ContestRuleType.ACM:
            ranks = ACMContestRank.objects.filter(contest=contest).select_related('user')
            rank_data = [{
                "user_id": rank.user.id,
                "username": rank.user.username,
                "accepted_number": rank.accepted_number,
                "total_time": rank.total_time,
                "submission_number": rank.submission_number,
                "submission_info": rank.submission_info
            } for rank in ranks]
        else:
            ranks = OIContestRank.objects.filter(contest=contest).select_related('user')
            rank_data = [{
                "user_id": rank.user.id,
                "username": rank.user.username,
                "total_score": rank.total_score,
                "submission_number": rank.submission_number,
                "submission_info": rank.submission_info
            } for rank in ranks]
        
        # Problem Stats per Attempt
        problem_stats = []
        for attempt in attempts:
            stats = ContestAttemptProblemStat.objects.filter(attempt=attempt).select_related('problem')
            for stat in stats:
                problem_stats.append({
                    "user_id": attempt.user.id,
                    "username": attempt.user.username,
                    "problem_id": stat.problem.id,
                    "problem_display_id": stat.problem._id,
                    "attempts": stat.attempts,
                    "best_result": stat.best_result,
                    "passed_cases": stat.passed_cases,
                    "total_cases": stat.total_cases,
                    "score": stat.score
                })
        
        return {
            "contest_info": contest_info,
            "participants": participants,
            "submissions": submission_data,
            "announcements": announcement_data,
            "time_extensions": extension_data,
            "rankings": rank_data,
            "problem_stats": problem_stats,
            "summary": {
                "total_participants": len(participants),
                "total_submissions": len(submission_data),
                "total_announcements": len(announcement_data),
                "total_time_extensions": len(extension_data),
                "total_violations": sum(p.get('fullscreen_exit_count', 0) for p in participants)
            }
        }
    
    def _generate_csv_response(self, black_box, contest):
        """Generate CSV files as a ZIP archive."""
        buffer = io.BytesIO()
        
        with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
            # Submissions CSV
            if black_box['submissions']:
                csv_buffer = io.StringIO()
                writer = csv.DictWriter(csv_buffer, fieldnames=black_box['submissions'][0].keys())
                writer.writeheader()
                writer.writerows(black_box['submissions'])
                zf.writestr('submissions.csv', csv_buffer.getvalue())
            
            # Participants CSV
            if black_box['participants']:
                csv_buffer = io.StringIO()
                writer = csv.DictWriter(csv_buffer, fieldnames=['user_id', 'username', 'real_name', 'started_at', 'finished_at', 'violations'])
                writer.writeheader()
                for p in black_box['participants']:
                    writer.writerow({
                        'user_id': p['user_id'],
                        'username': p['username'],
                        'real_name': p['real_name'],
                        'started_at': p['started_at'],
                        'finished_at': p['finished_at'],
                        'violations': json.dumps(p['violations'])
                    })
                zf.writestr('participants.csv', csv_buffer.getvalue())
            
            # Rankings CSV
            if black_box['rankings']:
                csv_buffer = io.StringIO()
                writer = csv.DictWriter(csv_buffer, fieldnames=black_box['rankings'][0].keys())
                writer.writeheader()
                for r in black_box['rankings']:
                    row = dict(r)
                    row['submission_info'] = json.dumps(r.get('submission_info', {}))
                    writer.writerow(row)
                zf.writestr('rankings.csv', csv_buffer.getvalue())
            
            # Summary
            zf.writestr('summary.json', json.dumps(black_box['summary'], indent=2))
        
        buffer.seek(0)
        response = HttpResponse(buffer.getvalue(), content_type='application/zip')
        response['Content-Disposition'] = f'attachment; filename="contest_{contest.id}_blackbox_csv.zip"'
        return response
    
    def _generate_zip_response(self, black_box, contest):
        """Generate comprehensive ZIP with all data."""
        buffer = io.BytesIO()
        
        with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
            # Main JSON data
            zf.writestr('data.json', json.dumps(black_box, indent=2, default=str))
            
            # Readable summary
            summary_text = self._generate_summary_text(black_box)
            zf.writestr('summary.txt', summary_text)
            
            # Individual submission codes
            submissions_with_code = Submission.objects.filter(contest=contest).select_related('problem')
            for sub in submissions_with_code:
                filename = f"code/{sub.username}/{sub.problem._id}_{sub.id}.txt"
                zf.writestr(filename, sub.code or "")
        
        buffer.seek(0)
        response = HttpResponse(buffer.getvalue(), content_type='application/zip')
        response['Content-Disposition'] = f'attachment; filename="contest_{contest.id}_blackbox.zip"'
        return response
    
    def _generate_summary_text(self, black_box):
        """Generate human-readable summary."""
        info = black_box['contest_info']
        summary = black_box['summary']
        
        lines = [
            "=" * 60,
            "CONTEST BLACK BOX - AUDIT TRAIL",
            "=" * 60,
            "",
            f"Contest: {info['title']}",
            f"ID: {info['id']}",
            f"Rule Type: {info['rule_type']}",
            f"Start Time: {info['start_time']}",
            f"End Time: {info['end_time']}",
            f"Created By: {info['created_by']}",
            f"Report Generated: {info['generated_at']}",
            "",
            "-" * 60,
            "SUMMARY",
            "-" * 60,
            f"Total Participants: {summary['total_participants']}",
            f"Total Submissions: {summary['total_submissions']}",
            f"Total Announcements: {summary['total_announcements']}",
            f"Time Extensions Granted: {summary['total_time_extensions']}",
            f"Total Integrity Violations: {summary['total_violations']}",
            "",
            "-" * 60,
            "TIME EXTENSIONS",
            "-" * 60,
        ]
        
        for ext in black_box['time_extensions']:
            lines.append(f"  - {ext['username']}: +{ext['extra_minutes']}min, -{ext['penalty_cleared_minutes']}min penalty")
            lines.append(f"    Reason: {ext['reason']}")
            lines.append(f"    Granted by: {ext['granted_by']} at {ext['granted_at']}")
            lines.append("")
        
        if not black_box['time_extensions']:
            lines.append("  No time extensions granted.")
        
        lines.extend([
            "",
            "-" * 60,
            "FILES INCLUDED",
            "-" * 60,
            "  data.json      - Complete structured data",
            "  summary.txt    - This file",
            "  code/          - All submission source codes",
            "",
            "=" * 60,
            "END OF REPORT",
            "=" * 60,
        ])
        
        return "\n".join(lines)


class ContestProctorPulseAPI(APIView):
    """
    Real-time proctoring pulse API. 
    Returns the current status, heartbeat, and violations for all participants.
    """
    @check_contest_permission(check_type="edit")
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Parameter error")
        
        # Get all attempts for this contest
        attempts = ContestAttempt.objects.filter(
            contest=self.contest
        ).select_related('user', 'user__userprofile').order_by('-last_heartbeat', 'user__username')
        
        return self.success(self.paginate_data(request, attempts, ContestProctorPulseSerializer))

