from rest_framework import serializers
from account.serializers import UserSerializer
from .models import (
    Course, CourseStaff, Coupon, Enrollment, ClassSession, 
    SessionRoom, AttendanceRecord, SessionRecording, 
    SessionNote, SessionAssignment, CourseAnnouncement
)

class CourseBaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = "__all__"

class CourseAdminSerializer(CourseBaseSerializer):
    created_by = UserSerializer(read_only=True)
    mentor = UserSerializer(read_only=True)

class CourseListSerializer(CourseBaseSerializer):
    mentor = UserSerializer(read_only=True)
    session_count = serializers.SerializerMethodField()
    enrolled_count = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()

    def get_session_count(self, obj):
        return obj.sessions.count()

    def get_enrolled_count(self, obj):
        return obj.enrollments.count()

    def get_is_enrolled(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Enrollment.objects.filter(course=obj, user=request.user).exists()
        return False


class SessionRoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionRoom
        fields = "__all__"

class SessionRecordingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionRecording
        fields = "__all__"

class SessionNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionNote
        fields = "__all__"

class SessionAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionAssignment
        fields = "__all__"

class ClassSessionSerializer(serializers.ModelSerializer):
    recording = SessionRecordingSerializer(read_only=True)
    note = SessionNoteSerializer(read_only=True)
    assignments = SessionAssignmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = ClassSession
        fields = ['id', 'course', 'title', 'description', 'day_label', 'schedule_time', 'scheduled_start', 'scheduled_end', 'format_mode', 'status', 'agenda', 'order', 'create_time', 'recording', 'note', 'assignments']

class EnrollmentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Enrollment
        fields = "__all__"

class MyEnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    class Meta:
        model = Enrollment
        fields = "__all__"

class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = "__all__"

class CourseStaffSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = CourseStaff
        fields = "__all__"

# This serializer aggregates everything for the Student's "Class Hub" payload
class ClassSessionHubSerializer(serializers.ModelSerializer):
    room = SessionRoomSerializer(read_only=True)
    recording = SessionRecordingSerializer(read_only=True)
    note = SessionNoteSerializer(read_only=True)
    assignments = SessionAssignmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = ClassSession
        fields = ['id', 'title', 'description', 'day_label', 'schedule_time', 'scheduled_start', 'scheduled_end', 'format_mode', 'status', 'agenda', 'order', 'room', 'recording', 'note', 'assignments']

class CourseDetailSerializer(serializers.ModelSerializer):
    mentor = UserSerializer(read_only=True)
    sessions = ClassSessionHubSerializer(many=True, read_only=True)
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = "__all__"

    def get_is_enrolled(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Enrollment.objects.filter(course=obj, user=request.user).exists()
        return False
