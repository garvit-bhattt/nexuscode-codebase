import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser


class DiscussionConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time discussion updates"""
    
    async def connect(self):
        self.discussion_id = self.scope['url_route']['kwargs'].get('discussion_id')
        self.room_group_name = f'discussion_{self.discussion_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        """Handle incoming WebSocket messages"""
        pass
    
    async def thread_update(self, event):
        """Send thread update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'thread_update',
            'data': event['data']
        }))
    
    async def reply_created(self, event):
        """Send new reply notification to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'reply_created',
            'data': event['data']
        }))
    
    async def vote_update(self, event):
        """Send vote update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'vote_update',
            'data': event['data']
        }))


class DiscussionListConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for discussion list updates"""
    
    async def connect(self):
        self.room_group_name = 'discussion_list'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        """Handle incoming WebSocket messages"""
        pass
    
    async def thread_created(self, event):
        """Send new thread notification to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'thread_created',
            'data': event['data']
        }))
