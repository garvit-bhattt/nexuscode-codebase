from rest_framework import serializers
from .models import NexusProject, JitsiRoom

class NexusProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = NexusProject
        fields = "__all__"

class CreateNexusProjectSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=128, required=False)
    problem_id = serializers.IntegerField(required=False)
    language = serializers.CharField(max_length=32)
    code = serializers.CharField()

class UpdateNexusProjectSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=128, required=False)
    code = serializers.CharField(required=False)
    language = serializers.CharField(max_length=32, required=False)
    settings = serializers.JSONField(required=False)

class JitsiRoomSerializer(serializers.ModelSerializer):
    join_url = serializers.SerializerMethodField()

    class Meta:
        model = JitsiRoom
        fields = "__all__"

    def get_join_url(self, obj):
        return obj.get_join_url()
