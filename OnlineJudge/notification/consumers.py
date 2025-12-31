import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async


class NotificationConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time notifications"""
    
    async def connect(self):
        # Get user from scope
        self.user = self.scope.get('user')
        
        if self.user and self.user.is_authenticated:
            self.room_group_name = f'notifications_{self.user.id}'
            
            # Join user's notification group
            await self.channel_layer.group_add(
                self.room_group_name,
                self.channel_name
            )
            
            await self.accept()
            
            # Send unread count on connect
            unread_count = await self.get_unread_count()
            await self.send(text_data=json.dumps({
                'type': 'unread_count',
                'data': {'unread_count': unread_count}
            }))
        else:
            # Accept but with limited functionality for anonymous users
            await self.accept()
    
    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        """Handle incoming messages (e.g., mark as read)"""
        try:
            data = json.loads(text_data)
            action = data.get('action')
            
            if action == 'mark_read':
                notification_id = data.get('notification_id')
                if notification_id:
                    await self.mark_notification_read(notification_id)
            
            elif action == 'mark_all_read':
                await self.mark_all_notifications_read()
            
            elif action == 'get_count':
                unread_count = await self.get_unread_count()
                await self.send(text_data=json.dumps({
                    'type': 'unread_count',
                    'data': {'unread_count': unread_count}
                }))
        
        except json.JSONDecodeError:
            pass
    
    async def new_notification(self, event):
        """Send new notification to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'new_notification',
            'data': event['data']
        }))
        
        # Also send updated count
        unread_count = await self.get_unread_count()
        await self.send(text_data=json.dumps({
            'type': 'unread_count',
            'data': {'unread_count': unread_count}
        }))
    
    @database_sync_to_async
    def get_unread_count(self):
        from .models import Notification
        if self.user and self.user.is_authenticated:
            return Notification.objects.filter(recipient=self.user, is_read=False).count()
        return 0
    
    @database_sync_to_async
    def mark_notification_read(self, notification_id):
        from .models import Notification
        try:
            notification = Notification.objects.get(id=notification_id, recipient=self.user)
            notification.is_read = True
            notification.save(update_fields=['is_read'])
        except Notification.DoesNotExist:
            pass
    
    @database_sync_to_async
    def mark_all_notifications_read(self):
        from .models import Notification
        Notification.objects.filter(recipient=self.user, is_read=False).update(is_read=True)
