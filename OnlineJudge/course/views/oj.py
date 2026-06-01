from utils.api import APIView
from account.decorators import login_required
from django.db.models import Q
from ..models import Course, ClassSession, Enrollment, AttendanceRecord, CourseStaff, Coupon, SessionRoom
from utils.jitsi import resolve_jitsi_domain
from ..serializers import (
    CourseBaseSerializer, CourseDetailSerializer, ClassSessionHubSerializer,
    EnrollmentSerializer, CourseListSerializer, CourseStaffSerializer, MyEnrollmentSerializer,
    SessionRoomSerializer, SessionRecordingSerializer, SessionNoteSerializer, SessionAssignmentSerializer
)


class CourseAPI(APIView):
    def get(self, request):
        course_id = request.GET.get("id")
        if course_id:
            try:
                course = Course.objects.get(id=course_id, status="published")
                return self.success(CourseDetailSerializer(course, context={"request": request}).data)
            except Course.DoesNotExist:
                return self.error("Course does not exist or is not published")
                
        # List all published courses
        courses = Course.objects.filter(status="published").order_by("-create_time")
        
        keyword = request.GET.get("keyword")
        if keyword:
            courses = courses.filter(Q(title__icontains=keyword) | Q(short_description__icontains=keyword))
            
        level = request.GET.get("level")
        if level:
            courses = courses.filter(level=level)

        return self.success(self.paginate_data(request, courses, CourseListSerializer))


class ClassSessionHubAPI(APIView):
    @login_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
            
        try:
            session = ClassSession.objects.get(id=session_id)
            
            # Check enrollment
            if not Enrollment.objects.filter(user=request.user, course=session.course).exists() and not request.user.is_admin():
                return self.error("You are not enrolled in this course")
                
            return self.success(ClassSessionHubSerializer(session).data)
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")


class CourseEnrollmentAPI(APIView):
    @login_required
    def post(self, request):
        course_id = request.data.get("course_id")
        coupon_code = request.data.get("coupon_code")
        
        try:
            course = Course.objects.get(id=course_id, status="published")
        except Course.DoesNotExist:
            return self.error("Course does not exist")
            
        if Enrollment.objects.filter(user=request.user, course=course).exists():
            return self.error("You are already enrolled in this course")
            
        coupon_obj = None
        if coupon_code:
            try:
                coupon_obj = Coupon.objects.get(course_id=course_id, code=coupon_code, is_active=True)
            except Coupon.DoesNotExist:
                return self.error("Invalid or expired coupon")
            
        enrollment = Enrollment.objects.create(
            user=request.user,
            course=course,
            coupon=coupon_obj,
            payment_status="completed" if course.price == 0 else "pending"
        )
        return self.success(EnrollmentSerializer(enrollment).data)


class CouponValidateAPI(APIView):
    @login_required
    def post(self, request):
        course_id = request.data.get("course_id")
        code = request.data.get("code")
        if not course_id or not code:
            return self.error("course_id and code are required")
            
        try:
            coupon = Coupon.objects.get(course_id=course_id, code=code, is_active=True)
            return self.success({
                "discount_text": coupon.discount_text,
                "scope": coupon.scope
            })
        except Coupon.DoesNotExist:
            return self.error("Invalid or expired coupon")


class MyEnrollmentsAPI(APIView):
    @login_required
    def get(self, request):
        enrollments = Enrollment.objects.filter(user=request.user).select_related("course")
        result = []
        for enrollment in enrollments:
            data = MyEnrollmentSerializer(enrollment, context={'request': request}).data
            # Compute progress from attendance records
            total_sessions = enrollment.course.sessions.count()
            sessions_attended = AttendanceRecord.objects.filter(
                user=request.user,
                session__course=enrollment.course
            ).values('session').distinct().count()
            progress_pct = round((sessions_attended / total_sessions) * 100) if total_sessions > 0 else 0
            data['total_sessions'] = total_sessions
            data['sessions_attended'] = sessions_attended
            data['progress_pct'] = progress_pct
            result.append(data)
        return self.success(result)


class SessionAttendanceAPI(APIView):
    @login_required
    def post(self, request):
        session_id = request.data.get("session_id")
        try:
            session = ClassSession.objects.get(id=session_id)
            record, created = AttendanceRecord.objects.get_or_create(
                user=request.user,
                session=session
            )
            # update session room attendance count
            if hasattr(session, 'room'):
                session.room.attendance_count = session.attendance_records.values('user').distinct().count()
                session.room.save()
                
            return self.success("Attendance marked")
        except ClassSession.DoesNotExist:
            return self.error("Session not found")

class CourseStaffAPI(APIView):
    def get(self, request):
        course_id = request.GET.get("course_id")
        if not course_id:
            return self.error("Parameter error, course_id is required")
        try:
            course = Course.objects.get(id=course_id)
            staff = CourseStaff.objects.filter(course=course).select_related("user")
            return self.success(CourseStaffSerializer(staff, many=True).data)
        except Course.DoesNotExist:
            return self.error("Course does not exist")

class SessionRoomJoinAPI(APIView):
    @login_required
    def get(self, request):
        return self.error("Live conferencing is temporarily disabled")

        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Missing session_id")
            
        try:
            session = ClassSession.objects.get(id=session_id)
        except ClassSession.DoesNotExist:
            return self.error("Class session does not exist")
            
        # Check enrollment
        is_enrolled = Enrollment.objects.filter(user=request.user, course=session.course).exists()
        if not is_enrolled and not request.user.is_admin():
            return self.error("You are not enrolled in this course")

        # Get or create room so first-time joins can self-heal missing setup.
        room, _ = SessionRoom.objects.get_or_create(
            session=session,
            defaults={
                "room_name": f"session-{session.id}",
                "domain": resolve_jitsi_domain()
            }
        )

        room.ensure_join_url(session)
        room.save(update_fields=["room_name", "join_url", "domain"])
            
        # Log attendance (idempotent — prevents duplicates on re-join)
        AttendanceRecord.objects.get_or_create(
            session=session,
            user=request.user
        )

        data = SessionRoomSerializer(room).data
        data["computed_join_url"] = room.join_url
        return self.success(data)


class SessionContentStudentAPI(APIView):
    """
    Returns recording, note, and assignments for a given session.
    Enrolled students and admins only.
    GET /api/course/session/content/?session_id=<id>
    """
    @login_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")

        try:
            session = ClassSession.objects.get(id=session_id)
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")

        is_enrolled = Enrollment.objects.filter(user=request.user, course=session.course).exists()
        if not is_enrolled and not request.user.is_admin():
            return self.error("You are not enrolled in this course")

        recording = None
        note = None
        try:
            recording = SessionRecordingSerializer(session.recording).data
        except Exception:
            pass
        try:
            note = SessionNoteSerializer(session.note).data
        except Exception:
            pass

        assignments = SessionAssignmentSerializer(
            session.assignments.all(), many=True
        ).data

        return self.success({
            "session_id": session.id,
            "title": session.title,
            "recording": recording,
            "note": note,
            "assignments": assignments,
        })

class CourseAnnouncementStudentAPI(APIView):
    """
    GET /api/course/announcement/?course_id=<id>
    Returns announcements for enrolled students.
    """
    @login_required
    def get(self, request):
        course_id = request.GET.get("course_id")
        if not course_id:
            return self.error("Parameter error, missing course_id")
        # Only enrolled students (or admins) can see announcements
        if request.user.is_authenticated:
            is_enrolled = Enrollment.objects.filter(
                user=request.user, course_id=course_id
            ).exists()
            if not is_enrolled and not request.user.is_admin():
                return self.error("You are not enrolled in this course")
        from ..models import CourseAnnouncement
        announcements = CourseAnnouncement.objects.filter(
            course_id=course_id
        ).select_related("created_by").order_by("-create_time")
        data = [
            {
                "id": a.id,
                "title": a.title,
                "content": a.content,
                "author": a.created_by.username if a.created_by else "Admin",
                "create_time": a.create_time.strftime("%Y-%m-%d %H:%M"),
            }
            for a in announcements
        ]
        return self.success(data)
