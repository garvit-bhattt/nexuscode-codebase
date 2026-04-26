from utils.api import APIView, validate_serializer
from account.decorators import super_admin_required, admin_role_required
from utils.jitsi import resolve_jitsi_domain
from ..models import (
    Course, ClassSession, Coupon, SessionRoom, Enrollment,
    SessionRecording, SessionNote, SessionAssignment, CourseStaff
)
from ..serializers import (
    CourseAdminSerializer, ClassSessionSerializer, CouponSerializer,
    SessionRoomSerializer, SessionRecordingSerializer, SessionNoteSerializer,
    SessionAssignmentSerializer
)

class CourseAdminAPI(APIView):
    @admin_role_required
    def post(self, request):
        data = request.data
        course = Course.objects.create(
            title=data.get("title", "New Course"),
            subtitle=data.get("subtitle", ""),
            description=data.get("description", ""),
            level=data.get("level", "Beginner"),
            batch=data.get("batch", ""),
            price=data.get("price", 0),
            created_by=request.user,
            mentor=request.user,
            hero_tags=data.get("hero_tags", [])
        )
        return self.success(CourseAdminSerializer(course).data)

    @admin_role_required
    def put(self, request):
        data = request.data
        try:
            course = Course.objects.get(id=data.pop("id"))
        except Course.DoesNotExist:
            return self.error("Course does not exist")
            
        ALLOWED_UPDATE_FIELDS = {
            'title', 'subtitle', 'short_description', 'description',
            'thumbnail', 'level', 'batch', 'price', 'status', 'hero_tags'
        }
        for k, v in data.items():
            if k in ALLOWED_UPDATE_FIELDS:
                setattr(course, k, v)
        course.save()
        return self.success(CourseAdminSerializer(course).data)

    @admin_role_required
    def get(self, request):
        course_id = request.GET.get("id")
        if course_id:
            try:
                course = Course.objects.get(id=course_id)
                return self.success(CourseAdminSerializer(course).data)
            except Course.DoesNotExist:
                return self.error("Course does not exist")
        
        courses = Course.objects.all().order_by("-create_time")
        if request.user.is_admin():
            courses = courses.filter(created_by=request.user)
            
        return self.success(self.paginate_data(request, courses, CourseAdminSerializer))


class ClassSessionAdminAPI(APIView):
    @admin_role_required
    def post(self, request):
        data = request.data
        try:
            course = Course.objects.get(id=data.get("course_id"))
        except Course.DoesNotExist:
            return self.error("Course does not exist")
            
        session = ClassSession.objects.create(
            course=course,
            title=data.get("title", "New Session"),
            day_label=data.get("day_label", ""),
            schedule_time=data.get("schedule_time", ""),
            scheduled_start=data.get("scheduled_start"),
            scheduled_end=data.get("scheduled_end"),
            status=data.get("status", "Closed"),
            order=data.get("order", 0)
        )
        return self.success(ClassSessionSerializer(session).data)

    @admin_role_required
    def put(self, request):
        data = request.data
        try:
            session = ClassSession.objects.get(id=data.pop("id"))
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")
            
        for k, v in data.items():
            setattr(session, k, v)
        session.save()
        return self.success(ClassSessionSerializer(session).data)

    @admin_role_required
    def get(self, request):
        course_id = request.GET.get("course_id")
        if not course_id:
            return self.error("Parameter error, missing course_id")
            
        sessions = ClassSession.objects.filter(course_id=course_id).order_by("order")
        return self.success(ClassSessionSerializer(sessions, many=True).data)


class SessionRoomAdminAPI(APIView):
    @admin_role_required
    def post(self, request):
        return self.error("Live conferencing is temporarily disabled")

        data = request.data
        try:
            session = ClassSession.objects.get(id=data.get("session_id"))
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")
            
        room, created = SessionRoom.objects.get_or_create(
            session=session,
            defaults={
                "room_name": data.get("room_name", f"session-{session.id}"),
                "domain": resolve_jitsi_domain(data.get("domain"))
            }
        )

        room.ensure_join_url(session)
        room.save(update_fields=["room_name", "join_url", "domain"])
        return self.success(SessionRoomSerializer(room).data)

    @admin_role_required
    def get(self, request):
        return self.error("Live conferencing is temporarily disabled")

        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
        try:
            room = SessionRoom.objects.get(session_id=session_id)
            return self.success(SessionRoomSerializer(room).data)
        except SessionRoom.DoesNotExist:
            return self.success(None)

    @admin_role_required
    def put(self, request):
        return self.error("Live conferencing is temporarily disabled")

        data = request.data
        try:
            room = SessionRoom.objects.get(id=data.pop("id"))
        except SessionRoom.DoesNotExist:
            return self.error("Room does not exist")
            
        for k, v in data.items():
            setattr(room, k, v)
        room.ensure_join_url(room.session, rewrite_legacy_name=False)
        room.save()
        return self.success(SessionRoomSerializer(room).data)

class SessionRecordingAdminAPI(APIView):
    @admin_role_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
        try:
            recording = SessionRecording.objects.get(session_id=session_id)
            return self.success(SessionRecordingSerializer(recording).data)
        except SessionRecording.DoesNotExist:
            return self.success(None)

    @admin_role_required
    def post(self, request):
        data = request.data
        try:
            session = ClassSession.objects.get(id=data.get("session_id"))
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")
            
        recording, created = SessionRecording.objects.get_or_create(
            session=session,
            defaults={
                "video_url": data.get("video_url", ""),
                "duration": data.get("duration", "")
            }
        )
        if not created:
            recording.video_url = data.get("video_url", recording.video_url)
            recording.duration = data.get("duration", recording.duration)
            recording.save()
        return self.success(SessionRecordingSerializer(recording).data)

class SessionNoteAdminAPI(APIView):
    @admin_role_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
        try:
            note = SessionNote.objects.get(session_id=session_id)
            return self.success(SessionNoteSerializer(note).data)
        except SessionNote.DoesNotExist:
            return self.success(None)

    @admin_role_required
    def post(self, request):
        data = request.data
        try:
            session = ClassSession.objects.get(id=data.get("session_id"))
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")
            
        note, created = SessionNote.objects.get_or_create(
            session=session,
            defaults={
                "content": data.get("content", ""),
                "author": request.user
            }
        )
        if not created:
            note.content = data.get("content", note.content)
            note.save()
        return self.success(SessionNoteSerializer(note).data)

class SessionAssignmentAdminAPI(APIView):
    @admin_role_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
        assignments = SessionAssignment.objects.filter(session_id=session_id)
        return self.success(SessionAssignmentSerializer(assignments, many=True).data)

    @admin_role_required
    def post(self, request):
        data = request.data
        try:
            session = ClassSession.objects.get(id=data.get("session_id"))
        except ClassSession.DoesNotExist:
            return self.error("Session does not exist")
            
        assignment = SessionAssignment.objects.create(
            session=session,
            problem_id=data.get("problem_id"),
            title=data.get("title", "New Assignment"),
            weight=data.get("weight", 1),
            deadline=data.get("deadline")
        )
        return self.success(SessionAssignmentSerializer(assignment).data)

    @admin_role_required
    def delete(self, request):
        assignment_id = request.GET.get("id")
        if not assignment_id:
            return self.error("Invalid parameter")
        try:
            SessionAssignment.objects.get(id=assignment_id).delete()
            return self.success()
        except SessionAssignment.DoesNotExist:
            return self.error("Assignment does not exist")

class SessionAttendanceAdminAPI(APIView):
    """
    GET /admin/course/session/attendance/?session_id=<id>
    Returns list of attendance records for a class session.
    """
    @admin_role_required
    def get(self, request):
        session_id = request.GET.get("session_id")
        if not session_id:
            return self.error("Parameter error, missing session_id")
        from ..models import AttendanceRecord
        records = AttendanceRecord.objects.filter(
            session_id=session_id
        ).select_related("user").order_by("join_time")
        data = [
            {
                "username": r.user.username,
                "join_time": r.join_time.strftime("%Y-%m-%d %H:%M") if r.join_time else None,
            }
            for r in records
        ]
        return self.success({"count": len(data), "records": data})


class CourseApprovalAdminAPI(APIView):
    """
    POST /admin/course/approval/
    body: { course_id, action: "submit"|"approve"|"reject", reason? }
    - submit: mentor → pending_approval
    - approve: superadmin → published
    - reject: superadmin → draft + reason stored
    """
    @admin_role_required
    def post(self, request):
        data = request.data
        course_id = data.get("course_id")
        action = data.get("action")
        reason = data.get("reason", "")
        if not course_id or action not in ("submit", "approve", "reject"):
            return self.error("course_id and action (submit|approve|reject) are required")
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return self.error("Course does not exist")

        if action == "submit":
            course.status = "pending_approval"
            course.approval_status = "Pending review"
        elif action == "approve":
            if not request.user.is_super_admin():
                return self.error("Only superadmin can approve courses")
            course.status = "published"
            course.approval_status = "Approved"
        elif action == "reject":
            if not request.user.is_super_admin():
                return self.error("Only superadmin can reject courses")
            course.status = "draft"
            course.approval_status = f"Rejected: {reason}" if reason else "Rejected"
        course.save()
        return self.success(CourseAdminSerializer(course).data)


class CourseAnnouncementAdminAPI(APIView):
    """
    GET  /admin/course/announcement/?course_id=<id>
    POST /admin/course/announcement/  { course_id, title, content }
    """
    @admin_role_required
    def get(self, request):
        course_id = request.GET.get("course_id")
        if not course_id:
            return self.error("Parameter error, missing course_id")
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

    @admin_role_required
    def post(self, request):
        data = request.data
        course_id = data.get("course_id")
        title = data.get("title", "").strip()
        content = data.get("content", "").strip()
        if not course_id or not title or not content:
            return self.error("course_id, title, and content are required")
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return self.error("Course does not exist")
        from ..models import CourseAnnouncement
        ann = CourseAnnouncement.objects.create(
            course=course,
            title=title,
            content=content,
            created_by=request.user,
        )
        return self.success({
            "id": ann.id,
            "title": ann.title,
            "content": ann.content,
            "author": request.user.username,
            "create_time": ann.create_time.strftime("%Y-%m-%d %H:%M"),
        })

class CouponAdminAPI(APIView):
    """
    GET    /admin/course/coupon/?course_id=<id>   List coupons for a course
    POST   /admin/course/coupon/                  Create a coupon
    PUT    /admin/course/coupon/                  Toggle active status
    DELETE /admin/course/coupon/?id=<id>          Delete a coupon
    """
    @admin_role_required
    def get(self, request):
        course_id = request.GET.get("course_id")
        if not course_id:
            return self.error("Parameter error, missing course_id")
        from ..models import Coupon
        coupons = Coupon.objects.filter(course_id=course_id).order_by("-created_at")
        data = [
            {
                "id": c.id,
                "code": c.code,
                "discount_text": c.discount_text,
                "scope": c.scope,
                "usage_policy": c.usage_policy,
                "is_active": c.is_active,
                "created_at": c.created_at.strftime("%Y-%m-%d %H:%M"),
            }
            for c in coupons
        ]
        return self.success(data)

    @admin_role_required
    def post(self, request):
        data = request.data
        course_id = data.get("course_id")
        code = (data.get("code") or "").strip().upper()
        discount_text = (data.get("discount_text") or "").strip()
        scope = data.get("scope", "All students")
        usage_policy = data.get("usage_policy", "One-time use")
        if not course_id or not code or not discount_text:
            return self.error("course_id, code, and discount_text are required")
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return self.error("Course does not exist")
        from ..models import Coupon
        if Coupon.objects.filter(code=code).exists():
            return self.error(f"Coupon code '{code}' already exists")
        coupon = Coupon.objects.create(
            course=course,
            code=code,
            discount_text=discount_text,
            scope=scope,
            usage_policy=usage_policy,
            is_active=True,
        )
        return self.success({
            "id": coupon.id,
            "code": coupon.code,
            "discount_text": coupon.discount_text,
            "scope": coupon.scope,
            "usage_policy": coupon.usage_policy,
            "is_active": coupon.is_active,
            "created_at": coupon.created_at.strftime("%Y-%m-%d %H:%M"),
        })

    @admin_role_required
    def put(self, request):
        """Toggle is_active on a coupon"""
        data = request.data
        coupon_id = data.get("id")
        if not coupon_id:
            return self.error("Parameter error, missing coupon id")
        from ..models import Coupon
        try:
            coupon = Coupon.objects.get(id=coupon_id)
        except Coupon.DoesNotExist:
            return self.error("Coupon does not exist")
        coupon.is_active = not coupon.is_active
        coupon.save()
        return self.success({"id": coupon.id, "is_active": coupon.is_active})

    @admin_role_required
    def delete(self, request):
        coupon_id = request.GET.get("id")
        if not coupon_id:
            return self.error("Parameter error, missing coupon id")
        from ..models import Coupon
        try:
            Coupon.objects.get(id=coupon_id).delete()
            return self.success()
        except Coupon.DoesNotExist:
            return self.error("Coupon does not exist")


class CourseApprovalQueueAPI(APIView):
    """
    GET /admin/course/approval/queue/
    Returns all courses in pending_approval state (superadmin only).
    """
    @admin_role_required
    def get(self, request):
        if not request.user.is_super_admin():
            return self.error("Only superadmin can access the approval queue")
        pending = Course.objects.filter(status="pending_approval").select_related("mentor", "created_by").order_by("create_time")
        data = [
            {
                "id": c.id,
                "title": c.title,
                "level": c.level,
                "mentor": c.mentor.username if c.mentor else None,
                "created_by": c.created_by.username if c.created_by else None,
                "submitted_at": c.last_update_time.strftime("%Y-%m-%d %H:%M"),
                "approval_status": c.approval_status or "Pending review",
                "price": c.price,
            }
            for c in pending
        ]
        return self.success(data)
