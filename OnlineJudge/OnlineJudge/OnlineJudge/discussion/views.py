from django.shortcuts import get_object_or_404
from django.db.models import Q, Count, F
from django.utils import timezone
from utils.api import APIView, CSRFExemptAPIView
from problem.models import Problem
from contest.models import Contest, ContestStatus
from account.models import User
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from .models import (
    DiscussionThread, DiscussionReply, DiscussionVote, DiscussionTag,
    DiscussionThreadTag, UserReputation, UserBookmark, UserSubscription,
    DiscussionNotification, DiscussionReport, DiscussionEditHistory,
    DiscussionMessage
)
from .serializers import (
    DiscussionThreadListSerializer, DiscussionThreadDetailSerializer,
    DiscussionThreadCreateSerializer, DiscussionReplyListSerializer,
    DiscussionReplyCreateSerializer, DiscussionReplyDetailSerializer,
    DiscussionVoteSerializer, DiscussionTagSerializer,
    DiscussionNotificationSerializer, UserReputationSerializer,
    DiscussionMessageSerializer
)

# Helper function to create notifications
def create_notification(recipient, notification_type, actor, thread=None, reply=None, message=''):
    """Create a notification and send via WebSocket"""
    from notification.models import Notification
    
    if recipient == actor:
        return None
    
    notification = Notification.objects.create(
        recipient=recipient,
        notification_type=notification_type,
        actor=actor,
        discussion_thread=thread,
        discussion_reply=reply,
        message=message
    )
    
    # Send via WebSocket
    channel_layer = get_channel_layer()
    from notification.serializers import NotificationSerializer
    serializer = NotificationSerializer(notification)
    
    async_to_sync(channel_layer.group_send)(
        f'notifications_{recipient.id}',
        {
            'type': 'new_notification',
            'data': serializer.data
        }
    )
    
    return notification

# ==================== DISCUSSION THREAD VIEWS ====================

class DiscussionThreadListAPI(APIView):
    """List discussions with filters and search"""
    
    def get(self, request):
        problem_id = request.GET.get('problem_id')
        contest_id = request.GET.get('contest_id')
        search = request.GET.get('search', '').strip()
        discussion_type = request.GET.get('type')
        sort_by = request.GET.get('sort', 'newest')
        tag = request.GET.get('tag')
        
        queryset = DiscussionThread.objects.select_related('author', 'problem').prefetch_related('tags')
        
        if problem_id:
            if contest_id:
                queryset = queryset.filter(problem___id=problem_id, problem__contest_id=contest_id)
            else:
                queryset = queryset.filter(problem___id=problem_id, problem__contest_id__isnull=True)
        

        
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(content__icontains=search)
            )
        
        if discussion_type:
            queryset = queryset.filter(discussion_type=discussion_type)
        
        if tag:
            queryset = queryset.filter(tags__name=tag)
        
        # Sorting
        if sort_by == 'popular':
            queryset = queryset.order_by('-view_count', '-created_at')
        elif sort_by == 'hot':
            queryset = queryset.order_by('-reply_count', '-updated_at')
        elif sort_by == 'trending':
            queryset = queryset.order_by('-updated_at')
        else:  # newest
            queryset = queryset.order_by('-created_at')
        
        # Pagination
        try:
            limit = min(int(request.GET.get('limit', 20)), 100)
            offset = int(request.GET.get('offset', 0))
        except ValueError:
            limit, offset = 20, 0
        
        total = queryset.count()
        threads = list(queryset[offset:offset + limit])
        
        serializer = DiscussionThreadListSerializer(
            threads, many=True, context={'request': request}
        )
        
        return self.success({
            'results': serializer.data,
            'total': total,
            'limit': limit,
            'offset': offset
        })

class DiscussionThreadCreateAPI(CSRFExemptAPIView):
    """Create new discussion thread"""
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        title = request.data.get('title', '').strip()
        content = request.data.get('content', '').strip()
        discussion_type = request.data.get('discussion_type', 'general')
        tags = request.data.get('tags', [])
        problem_id = request.data.get('problem_id')

        
        if not title or not content:
            return self.error('Title and content are required')
        
        if len(title) < 5 or len(title) > 256:
            return self.error('Title must be 5-256 characters')
        
        if len(content) < 10:
            return self.error('Content must be at least 10 characters')
        
        problem = None
        if problem_id:
            contest_id = request.data.get('contest_id')
            try:
                if contest_id:
                    problem = Problem.objects.get(_id=problem_id, contest_id=contest_id)
                else:
                    # Try to find a public problem first if no contest_id is provided
                    problems = Problem.objects.filter(_id=problem_id, contest_id__isnull=True)
                    if problems.exists():
                        problem = problems.first()
                    else:
                        # Fallback to any problem with this _id if no public one exists
                        problem = Problem.objects.get(_id=problem_id)
            except Problem.DoesNotExist:
                return self.error('Problem not found')
            
            # Lockdown: Prevent discussions during live contests
            if problem.contest and problem.contest.status == ContestStatus.CONTEST_UNDERWAY:
                if not getattr(request.user, 'is_staff', False):
                    return self.error('Discussions are locked while the contest is live to prevent cheating.')
            
            # Check for existing thread by same author for this problem
            if DiscussionThread.objects.filter(author=request.user, problem=problem).exists():
                return self.error('You have already shared your thoughts for this problem. Please edit your existing post.')
        
        thread = DiscussionThread.objects.create(
            problem=problem,

            author=request.user,
            title=title,
            content=content,
            discussion_type=discussion_type
        )
        
        for tag_id in tags:
            try:
                tag = DiscussionTag.objects.get(id=tag_id)
                DiscussionThreadTag.objects.create(thread=thread, tag=tag)
            except:
                pass
        
        rep, _ = UserReputation.objects.get_or_create(user=request.user)
        rep.discussions_created += 1
        rep.total_points += 5
        rep.save()
        
        serializer = DiscussionThreadDetailSerializer(thread, context={'request': request})
        return self.success(serializer.data)

class DiscussionThreadDetailAPI(CSRFExemptAPIView):
    """Get single thread with all replies"""
    
    def get(self, request, thread_id):
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        
        thread.view_count += 1
        thread.save(update_fields=['view_count'])
        
        # Notify author when someone views their thread (limit frequency)
        if request.user.is_authenticated and thread.author != request.user:
            # Only notify once per day per user per thread
            from notification.models import Notification
            from datetime import timedelta
            one_day_ago = timezone.now() - timedelta(days=1)
            
            recent_view_notif = Notification.objects.filter(
                recipient=thread.author,
                actor=request.user,
                notification_type='post_viewed',
                discussion_thread=thread,
                created_at__gte=one_day_ago
            ).exists()
            
            if not recent_view_notif:
                create_notification(
                    recipient=thread.author,
                    notification_type='post_viewed',
                    actor=request.user,
                    thread=thread,
                    message=f'{request.user.username} viewed your post "{thread.title[:50]}"'
                )
        
        serializer = DiscussionThreadDetailSerializer(
            thread, context={'request': request}
        )
        return self.success(serializer.data)
    
    def put(self, request, thread_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        
        if thread.author != request.user and not getattr(request.user, 'is_staff', False):
            return self.error('Permission denied')
        
        if thread.is_locked:
            return self.error('Thread is locked')
        
        title = request.data.get('title')
        content = request.data.get('content')
        accepted_reply_id = request.data.get('accepted_reply_id')
        
        if title:
            thread.title = title
        
        if content:
            DiscussionEditHistory.objects.create(
                thread=thread,
                old_content=thread.content,
                new_content=content,
                edited_by=request.user,
                edit_reason=request.data.get('edit_reason', '')
            )
            thread.content = content
            thread.is_edited = True
            thread.edited_at = timezone.now()
        
        if accepted_reply_id:
            thread.accepted_reply_id = accepted_reply_id
        
        thread.save()
        serializer = DiscussionThreadDetailSerializer(thread, context={'request': request})
        return self.success(serializer.data)
    
    def delete(self, request, thread_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        
        if thread.author != request.user and not getattr(request.user, 'is_staff', False):
            return self.error('Permission denied')
        
        thread.delete()
        return self.success('Thread deleted')

# ==================== DISCUSSION REPLY VIEWS ====================

class DiscussionReplyCreateAPI(CSRFExemptAPIView):
    """Create reply to thread"""
    
    def post(self, request, thread_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        
        if thread.is_locked:
            return self.error('Thread is locked')
        
        # Lockdown: Prevent replies during live contests
        if thread.problem and thread.problem.contest and thread.problem.contest.status == ContestStatus.CONTEST_UNDERWAY:
            if not getattr(request.user, 'is_staff', False):
                return self.error('Replies are disabled while the contest is live.')
        
        content = request.data.get('content', '').strip()
        parent_reply_id = request.data.get('parent_reply_id')
        
        if not content or len(content) < 3:
            return self.error('Reply must be at least 3 characters')
        
        parent_reply = None
        if parent_reply_id:
            try:
                parent_reply = DiscussionReply.objects.get(id=parent_reply_id, thread=thread)
            except DiscussionReply.DoesNotExist:
                return self.error('Parent reply not found')
        
        reply = DiscussionReply.objects.create(
            thread=thread,
            author=request.user,
            content=content,
            parent_reply=parent_reply
        )
        
        thread.reply_count += 1
        thread.save(update_fields=['reply_count'])
        
        rep, _ = UserReputation.objects.get_or_create(user=request.user)
        rep.replies_created += 1
        rep.total_points += 2
        rep.save()
        
        # Create notification for thread author
        if thread.author != request.user:
            DiscussionNotification.objects.create(
                user=thread.author,
                notification_type='reply',
                thread=thread,
                actor=request.user
            )
            # Also create notification in notification app
            create_notification(
                recipient=thread.author,
                notification_type='discussion_reply',
                actor=request.user,
                thread=thread,
                reply=reply,
                message=f'{request.user.username} replied to your post "{thread.title[:50]}"'
            )
        
        # Also notify parent reply author if nested reply
        if parent_reply and parent_reply.author != request.user:
            create_notification(
                recipient=parent_reply.author,
                notification_type='reply_to_reply',
                actor=request.user,
                thread=thread,
                reply=reply,
                message=f'{request.user.username} replied to your comment'
            )
        
        serializer = DiscussionReplyDetailSerializer(reply, context={'request': request})
        
        # Broadcast new reply via WebSocket
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f'discussion_{thread_id}',
            {
                'type': 'reply_created',
                'data': serializer.data
            }
        )
        return self.success(serializer.data)

class DiscussionReplyDetailAPI(CSRFExemptAPIView):
    """Get, update, delete reply"""
    
    def get(self, request, reply_id):
        reply = get_object_or_404(DiscussionReply, id=reply_id)
        serializer = DiscussionReplyDetailSerializer(reply, context={'request': request})
        return self.success(serializer.data)
    
    def put(self, request, reply_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        reply = get_object_or_404(DiscussionReply, id=reply_id)
        
        if reply.author != request.user and not getattr(request.user, 'is_staff', False):
            return self.error('Permission denied')
        
        if reply.thread.is_locked:
            return self.error('Thread is locked')
        
        content = request.data.get('content', '').strip()
        
        if content and len(content) >= 3:
            DiscussionEditHistory.objects.create(
                reply=reply,
                old_content=reply.content,
                new_content=content,
                edited_by=request.user,
                edit_reason=request.data.get('edit_reason', '')
            )
            reply.content = content
            reply.is_edited = True
            reply.edited_at = timezone.now()
            reply.save()
        
        serializer = DiscussionReplyDetailSerializer(reply, context={'request': request})
        return self.success(serializer.data)
    
    def delete(self, request, reply_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        reply = get_object_or_404(DiscussionReply, id=reply_id)
        
        if reply.author != request.user and not getattr(request.user, 'is_staff', False):
            return self.error('Permission denied')
        
        thread = reply.thread
        thread.reply_count = max(0, thread.reply_count - 1)
        thread.save(update_fields=['reply_count'])
        
        reply.delete()
        return self.success('Reply deleted')

# ==================== VOTING VIEWS ====================

class DiscussionVoteAPI(CSRFExemptAPIView):
    """Vote on thread or reply"""
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        vote_value = request.data.get('vote_value')
        thread_id = request.data.get('thread_id')
        reply_id = request.data.get('reply_id')
        
        if vote_value not in [1, -1, 0]:
            return self.error('vote_value must be 1, -1, or 0')
        
        if not thread_id and not reply_id:
            return self.error('thread_id or reply_id required')
        
        channel_layer = get_channel_layer()
        
        if thread_id:
            thread = get_object_or_404(DiscussionThread, id=thread_id)
            vote, created = DiscussionVote.objects.update_or_create(
                user=request.user, thread=thread, reply=None,
                defaults={'vote_value': vote_value}
            )
            
            thread.upvote_count = thread.votes.filter(vote_value=1).count()
            thread.downvote_count = thread.votes.filter(vote_value=-1).count()
            thread.save(update_fields=['upvote_count', 'downvote_count'])
            
            # Send notification for upvotes
            if vote_value == 1 and created:
                create_notification(
                    recipient=thread.author,
                    notification_type='discussion_upvote',
                    actor=request.user,
                    thread=thread,
                    message=f'{request.user.username} upvoted your post "{thread.title[:50]}"'
                )
            
            # Broadcast vote update via WebSocket
            async_to_sync(channel_layer.group_send)(
                f'discussion_{thread_id}',
                {
                    'type': 'vote_update',
                    'data': {
                        'thread_id': thread_id,
                        'upvote_count': thread.upvote_count,
                        'downvote_count': thread.downvote_count
                    }
                }
            )
            
            return self.success({'voted': vote_value})
        else:
            reply = get_object_or_404(DiscussionReply, id=reply_id)
            vote, created = DiscussionVote.objects.update_or_create(
                user=request.user, reply=reply, thread=None,
                defaults={'vote_value': vote_value}
            )
            
            reply.upvote_count = reply.votes.filter(vote_value=1).count()
            reply.downvote_count = reply.votes.filter(vote_value=-1).count()
            reply.save(update_fields=['upvote_count', 'downvote_count'])
            
            # Send notification for upvotes
            if vote_value == 1 and created:
                create_notification(
                    recipient=reply.author,
                    notification_type='reply_upvote',
                    actor=request.user,
                    thread=reply.thread,
                    reply=reply,
                    message=f'{request.user.username} upvoted your comment'
                )
            
            # Broadcast vote update via WebSocket
            async_to_sync(channel_layer.group_send)(
                f'discussion_{reply.thread_id}',
                {
                    'type': 'vote_update',
                    'data': {
                        'reply_id': reply_id,
                        'upvote_count': reply.upvote_count,
                        'downvote_count': reply.downvote_count
                    }
                }
            )
            
            if vote_value == 1 and created:
                rep, _ = UserReputation.objects.get_or_create(user=reply.author)
                rep.total_points += 1
                rep.helpful_answers += 1
                rep.save()
            
            return self.success({'voted': vote_value})

# ==================== BOOKMARK & SUBSCRIPTION ====================

class UserBookmarkAPI(CSRFExemptAPIView):
    """Bookmark/unbookmark thread"""
    
    def post(self, request, thread_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        bookmark, created = UserBookmark.objects.get_or_create(
            user=request.user, thread=thread
        )
        if created:
            return self.success({'bookmarked': True})
        else:
            bookmark.delete()
            return self.success({'bookmarked': False})

class UserSubscriptionAPI(CSRFExemptAPIView):
    """Subscribe/unsubscribe to thread"""
    
    def post(self, request, thread_id):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        thread = get_object_or_404(DiscussionThread, id=thread_id)
        sub, created = UserSubscription.objects.get_or_create(
            user=request.user, thread=thread
        )
        if created:
            return self.success({'subscribed': True})
        else:
            sub.delete()
            return self.success({'subscribed': False})

# ==================== NOTIFICATIONS ====================

class DiscussionNotificationListAPI(CSRFExemptAPIView):
    """Get user notifications"""
    
    def get(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        unread_only = request.GET.get('unread', 'false').lower() == 'true'
        queryset = DiscussionNotification.objects.filter(user=request.user)
        
        if unread_only:
            queryset = queryset.filter(is_read=False)
        
        try:
            limit = min(int(request.GET.get('limit', 20)), 100)
            offset = int(request.GET.get('offset', 0))
        except ValueError:
            limit, offset = 20, 0
        
        total = queryset.count()
        notifications = list(queryset[offset:offset + limit])
        
        serializer = DiscussionNotificationSerializer(notifications, many=True)
        return self.success({
            'results': serializer.data,
            'total': total
        })
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        notification_ids = request.data.get('notification_ids', [])
        DiscussionNotification.objects.filter(
            id__in=notification_ids, user=request.user
        ).update(is_read=True)
        return self.success('Marked as read')

# ==================== USER REPUTATION ====================

class UserReputationAPI(APIView):
    """Get user reputation"""
    
    def get(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
            rep, _ = UserReputation.objects.get_or_create(user=user)
            serializer = UserReputationSerializer(rep)
            return self.success(serializer.data)
        except User.DoesNotExist:
            return self.error('User not found')

# ==================== TAGS ====================

class DiscussionTagListAPI(APIView):
    """Get all discussion tags"""
    
    def get(self, request):
        tags = DiscussionTag.objects.all()
        serializer = DiscussionTagSerializer(tags, many=True)
        return self.success(serializer.data)

# ==================== LEGACY ENDPOINT ====================

class DiscussionListCreateAPI(CSRFExemptAPIView):
    """DEPRECATED: Legacy endpoint for backward compatibility"""
    
    def get(self, request):
        qs = DiscussionMessage.objects.all().order_by('-create_time')
        problem_id = request.GET.get('problem_id')
        if problem_id:
            qs = qs.filter(problem___id=problem_id)
        data = DiscussionMessageSerializer(qs[:200], many=True).data
        return self.success(data)
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        problem_id = request.data.get('problem_id')
        message = request.data.get('message', '').strip()
        
        if not problem_id or not message:
            return self.error('problem_id and message required')
        
        try:
            if problem_id:
                # Similar logic for legacy endpoint
                problems = Problem.objects.filter(_id=problem_id, contest_id__isnull=True)
                if problems.exists():
                    problem = problems.first()
                else:
                    problem = Problem.objects.filter(_id=problem_id).first()
                
                if not problem:
                    return self.error('Problem does not exist')
        except Exception:
            return self.error('Problem does not exist')
        
        thread = DiscussionThread.objects.create(
            problem=problem,
            author=request.user,
            title=message[:100],
            content=message,
            discussion_type='general'
        )
        
        DiscussionMessage.objects.create(
            problem=problem,
            user=request.user,
            username=request.user.username,
            message=message
        )
        
        serializer = DiscussionThreadDetailSerializer(thread, context={'request': request})
        return self.success(serializer.data)
