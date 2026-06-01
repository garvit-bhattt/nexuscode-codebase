from rest_framework import serializers
from .models import Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source='actor.username', read_only=True, allow_null=True)
    actor_id = serializers.IntegerField(source='actor.id', read_only=True, allow_null=True)
    actor_avatar = serializers.CharField(source='actor.userprofile.avatar', read_only=True, allow_null=True)
    action_url = serializers.SerializerMethodField()
    discussion_thread_id = serializers.IntegerField(source='discussion_thread.id', read_only=True, allow_null=True)
    discussion_thread_title = serializers.CharField(source='discussion_thread.title', read_only=True, allow_null=True)
    contest_id = serializers.IntegerField(source='contest.id', read_only=True, allow_null=True)
    contest_title = serializers.CharField(source='contest.title', read_only=True, allow_null=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'category', 'message',
            'actor_name', 'actor_id', 'actor_avatar',
            'discussion_thread_id', 'discussion_thread_title',
            'contest_id', 'contest_title',
            'action_url', 'is_read', 'is_seen', 'created_at'
        ]
    
    def get_action_url(self, obj):
        return obj.get_action_url()


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            'contest_notifications', 'discussion_notifications',
            'submission_notifications', 'system_notifications',
            'email_notifications'
        ]
