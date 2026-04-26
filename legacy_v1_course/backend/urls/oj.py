from django.urls import path
from ..views.oj import (
    CourseAPI, ClassSessionHubAPI, CourseEnrollmentAPI, 
    SessionAttendanceAPI, CourseStaffAPI, CouponValidateAPI, MyEnrollmentsAPI,
    SessionRoomJoinAPI, SessionContentStudentAPI, CourseAnnouncementStudentAPI
)


urlpatterns = [
    path("course/", CourseAPI.as_view(), name="course_api"),
    path("course/session/", ClassSessionHubAPI.as_view(), name="class_session_api"),
    path("course/enroll/", CourseEnrollmentAPI.as_view(), name="course_enroll_api"),
    path("course/coupon/validate/", CouponValidateAPI.as_view(), name="course_coupon_validate_api"),
    path("course/enrollments/me/", MyEnrollmentsAPI.as_view(), name="course_my_enrollments_api"),
    path("course/attendance/", SessionAttendanceAPI.as_view(), name="session_attendance_api"),
    path("course/staff/", CourseStaffAPI.as_view(), name="course_staff_api"),
    path("course/session/room/join/", SessionRoomJoinAPI.as_view(), name="session_room_join_api"),
    path("course/session/content/", SessionContentStudentAPI.as_view(), name="session_content_student_api"),
    path("course/announcement/", CourseAnnouncementStudentAPI.as_view(), name="course_announcement_student_api"),
]
