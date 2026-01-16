from django.db.models import Q
from utils.api import APIView, CSRFExemptAPIView
from .models import Notification, NotificationPreference
from .serializers import NotificationSerializer, NotificationPreferenceSerializer


class NotificationListAPI(APIView):
    """Get user's notifications"""
    
    def get(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        category = request.GET.get('category')
        unread_only = request.GET.get('unread_only', 'false').lower() == 'true'
        
        notifications = Notification.objects.filter(recipient=request.user)
        
        if category:
            notifications = notifications.filter(category=category)
        
        if unread_only:
            notifications = notifications.filter(is_read=False)
        
        # Get counts
        unread_count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        unseen_count = Notification.objects.filter(recipient=request.user, is_seen=False).count()
        
        data = self.paginate_data(request, notifications, NotificationSerializer)
        data['unread_count'] = unread_count
        data['unseen_count'] = unseen_count
        
        return self.success(data)


class NotificationCountAPI(APIView):
    """Get unread notification count"""
    
    def get(self, request):
        if not request.user.is_authenticated:
            return self.success({'unread_count': 0, 'unseen_count': 0})
        
        unread_count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        unseen_count = Notification.objects.filter(recipient=request.user, is_seen=False).count()
        
        return self.success({
            'unread_count': unread_count,
            'unseen_count': unseen_count
        })


class NotificationMarkReadAPI(CSRFExemptAPIView):
    """Mark notification(s) as read"""
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        notification_id = request.data.get('notification_id')
        mark_all = request.data.get('mark_all', False)
        
        if mark_all:
            Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
            return self.success({'message': 'All notifications marked as read'})
        
        if notification_id:
            try:
                notification = Notification.objects.get(id=notification_id, recipient=request.user)
                notification.is_read = True
                notification.save(update_fields=['is_read'])
                return self.success({'message': 'Notification marked as read'})
            except Notification.DoesNotExist:
                return self.error('Notification not found')
        
        return self.error('notification_id or mark_all required')


class NotificationMarkSeenAPI(CSRFExemptAPIView):
    """Mark notifications as seen (when dropdown is opened)"""
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        Notification.objects.filter(recipient=request.user, is_seen=False).update(is_seen=True)
        return self.success({'message': 'Notifications marked as seen'})


class NotificationDeleteAPI(CSRFExemptAPIView):
    """Delete notification(s)"""
    
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        notification_id = request.data.get('notification_id')
        delete_all_read = request.data.get('delete_all_read', False)
        
        if delete_all_read:
            Notification.objects.filter(recipient=request.user, is_read=True).delete()
            return self.success({'message': 'All read notifications deleted'})
        
        if notification_id:
            try:
                notification = Notification.objects.get(id=notification_id, recipient=request.user)
                notification.delete()
                return self.success({'message': 'Notification deleted'})
            except Notification.DoesNotExist:
                return self.error('Notification not found')
        
        return self.error('notification_id or delete_all_read required')


class NotificationPreferenceAPI(CSRFExemptAPIView):
    """Get/Update notification preferences"""
    
    def get(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        prefs, created = NotificationPreference.objects.get_or_create(recipient=request.user)
        serializer = NotificationPreferenceSerializer(prefs)
        return self.success(serializer.data)
    
    def put(self, request):
        if not request.user.is_authenticated:
            return self.error('Login required')
        
        prefs, created = NotificationPreference.objects.get_or_create(recipient=request.user)
        serializer = NotificationPreferenceSerializer(prefs, data=request.data, partial=True)
        
        if serializer.is_valid():
            serializer.save()
            return self.success(serializer.data)
        
        return self.error(str(serializer.errors))
