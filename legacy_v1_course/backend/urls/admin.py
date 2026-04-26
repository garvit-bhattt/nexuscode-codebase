from django.urls import path
from ..views.admin import (
    CourseAdminAPI, ClassSessionAdminAPI, SessionRoomAdminAPI,
    SessionRecordingAdminAPI, SessionNoteAdminAPI, SessionAssignmentAdminAPI,
    SessionAttendanceAdminAPI, CourseApprovalAdminAPI, CourseAnnouncementAdminAPI,
    CouponAdminAPI, CourseApprovalQueueAPI
)

urlpatterns = [
    path("course/", CourseAdminAPI.as_view(), name="course_admin_api"),
    path("course/session/", ClassSessionAdminAPI.as_view(), name="class_session_admin_api"),
    path("course/session/room/", SessionRoomAdminAPI.as_view(), name="session_room_admin_api"),
    path("course/session/recording/", SessionRecordingAdminAPI.as_view(), name="session_recording_admin_api"),
    path("course/session/note/", SessionNoteAdminAPI.as_view(), name="session_note_admin_api"),
    path("course/session/assignment/", SessionAssignmentAdminAPI.as_view(), name="session_assignment_admin_api"),
    path("course/session/attendance/", SessionAttendanceAdminAPI.as_view(), name="session_attendance_admin_api"),
    path("course/approval/", CourseApprovalAdminAPI.as_view(), name="course_approval_admin_api"),
    path("course/announcement/", CourseAnnouncementAdminAPI.as_view(), name="course_announcement_admin_api"),
    path("course/coupon/", CouponAdminAPI.as_view(), name="coupon_admin_api"),
    path("course/approval/queue/", CourseApprovalQueueAPI.as_view(), name="course_approval_queue_api"),
]
