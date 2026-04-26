import uuid
from django.db import models
from utils.jitsi import resolve_jitsi_domain
from django.conf import settings
from account.models import User
from problem.models import Problem
from utils.models import JSONField, RichTextField

class CourseStatus(object):
    DRAFT = "draft"
    PENDING_APPROVAL = "pending_approval"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class CourseLevel(object):
    BEGINNER = "Beginner"
    INTERMEDIATE = "Intermediate"
    ADVANCED = "Advanced"

class StaffRole(object):
    LEAD_MENTOR = "Lead Mentor"
    TA = "Teaching Assistant"

class Course(models.Model):
    title = models.CharField(max_length=256)
    subtitle = models.TextField(blank=True, null=True)
    short_description = models.CharField(max_length=500, blank=True, null=True) # Used in course cards
    description = RichTextField(blank=True, null=True)
    thumbnail = models.URLField(blank=True, null=True) # Used for course listings
    level = models.CharField(max_length=50, default=CourseLevel.BEGINNER)
    batch = models.CharField(max_length=128, blank=True, null=True)  # Cohort label
    price = models.IntegerField(default=0)
    
    status = models.CharField(max_length=30, default=CourseStatus.DRAFT)
    approval_status = models.CharField(max_length=100, blank=True, null=True)
    
    # Store dynamic tags like ["Template-based", "Self-hosted Jitsi"]
    hero_tags = JSONField(default=list) 
    
    mentor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='mentored_courses')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_courses')
    create_time = models.DateTimeField(auto_now_add=True)
    last_update_time = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "course"
        ordering = ("-create_time",)

class CourseStaff(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="staff")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="course_staff_roles")
    role = models.CharField(max_length=50, default=StaffRole.TA)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_staff"
        unique_together = (("course", "user"),)

class Coupon(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="coupons")
    code = models.CharField(max_length=50, unique=True)
    discount_text = models.CharField(max_length=100) # e.g., "20% off"
    scope = models.CharField(max_length=100)
    usage_policy = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_coupon"

class Enrollment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="enrollments")
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="enrollments")
    coupon = models.ForeignKey(Coupon, on_delete=models.SET_NULL, null=True, blank=True)
    payment_status = models.CharField(max_length=50, default="pending")
    progress = models.IntegerField(default=0)
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_enrollment"
        unique_together = (("user", "course"),)

class ClassSession(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="sessions")
    title = models.CharField(max_length=256)
    description = models.TextField(blank=True, null=True)
    day_label = models.CharField(max_length=50, blank=True, null=True) # e.g. "Week 1, Day 1"
    schedule_time = models.CharField(max_length=128, blank=True, null=True) # "Today, 7:00 PM"
    scheduled_start = models.DateTimeField(null=True, blank=True)
    scheduled_end = models.DateTimeField(null=True, blank=True)
    format_mode = models.CharField(max_length=100, default="Hybrid live class")
    status = models.CharField(max_length=50, default="Closed")
    agenda = JSONField(default=list) # Array of agenda strings
    order = models.IntegerField(default=0)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_session"
        ordering = ("order", "create_time")

class SessionRoom(models.Model):
    session = models.OneToOneField(ClassSession, on_delete=models.CASCADE, related_name="room")
    room_name = models.CharField(max_length=256) # Jitsi Room Hash/Name
    join_url = models.URLField(blank=True, null=True)
    domain = models.CharField(max_length=100, default="meet.jit.si")
    attendance_count = models.IntegerField(default=0)
    is_live = models.BooleanField(default=False)

    @staticmethod
    def build_safe_room_name(session):
        return f"nexuscode-course-{session.course_id}-session-{session.id}-{uuid.uuid4().hex[:8]}"

    def ensure_join_url(self, session=None, rewrite_legacy_name=True):
        session = session or self.session

        if not self.room_name or (rewrite_legacy_name and self.room_name == f"session-{session.id}"):
            self.room_name = self.build_safe_room_name(session)

        self.domain = resolve_jitsi_domain(self.domain)
        if not self.domain:
            self.join_url = ""
            return self.join_url

        self.join_url = f"https://{self.domain}/{self.room_name}"
        return self.join_url

    class Meta:
        db_table = "course_session_room"

class AttendanceRecord(models.Model):
    session = models.ForeignKey(ClassSession, on_delete=models.CASCADE, related_name="attendance_records")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    join_time = models.DateTimeField(auto_now_add=True)
    leave_time = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "course_attendance"

class SessionRecording(models.Model):
    session = models.OneToOneField(ClassSession, on_delete=models.CASCADE, related_name="recording")
    video_url = models.URLField()
    duration = models.CharField(max_length=50, blank=True, null=True)
    upload_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_session_recording"

class SessionNote(models.Model):
    session = models.OneToOneField(ClassSession, on_delete=models.CASCADE, related_name="note")
    content = RichTextField()
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    last_update_time = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "course_session_note"

class SessionAssignment(models.Model):
    session = models.ForeignKey(ClassSession, on_delete=models.CASCADE, related_name="assignments")
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    title = models.CharField(max_length=256)
    weight = models.IntegerField(default=1)
    deadline = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "course_session_assignment"

class CourseAnnouncement(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="announcements")
    title = models.CharField(max_length=256)
    content = RichTextField()
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "course_announcement"
        ordering = ("-create_time",)
