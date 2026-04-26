from utils.api import serializers
import bleach
from utils.api._serializers import UsernameSerializer

from .models import Announcement


class CreateAnnouncementSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=64)
    content = serializers.CharField(max_length=1024 * 1024 * 8)
    visible = serializers.BooleanField()

    def validate_content(self, value):
        return bleach.clean(value, tags=list(bleach.sanitizer.ALLOWED_TAGS) + ['p', 'img', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'ul', 'ol', 'li', 'br', 'hr', 'strong', 'em', 'u', 's', 'a', 'b', 'i'], attributes={'*': ['class', 'style'], 'a': ['href', 'title', 'target'], 'img': ['src', 'alt', 'width', 'height']})


class AnnouncementSerializer(serializers.ModelSerializer):
    created_by = UsernameSerializer()

    class Meta:
        model = Announcement
        fields = "__all__"


class EditAnnouncementSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField(max_length=64)
    content = serializers.CharField(max_length=1024 * 1024 * 8)
    visible = serializers.BooleanField()

    def validate_content(self, value):
        return bleach.clean(value, tags=list(bleach.sanitizer.ALLOWED_TAGS) + ['p', 'img', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'ul', 'ol', 'li', 'br', 'hr', 'strong', 'em', 'u', 's', 'a', 'b', 'i'], attributes={'*': ['class', 'style'], 'a': ['href', 'title', 'target'], 'img': ['src', 'alt', 'width', 'height']})
