from account.decorators import super_admin_required
from account.models_activity import AdminActivityLog
from utils.api import APIView, validate_serializer

from announcement.models import Announcement
from announcement.serializers import (AnnouncementSerializer, CreateAnnouncementSerializer,
                                      EditAnnouncementSerializer)


class AnnouncementAdminAPI(APIView):
    @validate_serializer(CreateAnnouncementSerializer)
    @super_admin_required
    def post(self, request):
        """
        publish announcement
        """
        data = request.data
        announcement = Announcement.objects.create(title=data["title"],
                                                   content=data["content"],
                                                   created_by=request.user,
                                                   visible=data["visible"])
        
        # Log announcement creation
        AdminActivityLog.log(
            request=request,
            action='CREATE',
            resource_type='Announcement',
            resource_id=announcement.id,
            resource_name=announcement.title,
            details={'visible': data["visible"]}
        )
        
        return self.success(AnnouncementSerializer(announcement).data)

    @validate_serializer(EditAnnouncementSerializer)
    @super_admin_required
    def put(self, request):
        """
        edit announcement
        """
        data = request.data
        try:
            announcement = Announcement.objects.get(id=data.pop("id"))
        except Announcement.DoesNotExist:
            return self.error("Announcement does not exist")

        # Track modified fields
        modified_fields = list(data.keys())
        
        for k, v in data.items():
            setattr(announcement, k, v)
        announcement.save()
        
        # Log announcement update
        AdminActivityLog.log(
            request=request,
            action='UPDATE',
            resource_type='Announcement',
            resource_id=announcement.id,
            resource_name=announcement.title,
            details={'modified_fields': modified_fields}
        )

        return self.success(AnnouncementSerializer(announcement).data)

    @super_admin_required
    def get(self, request):
        """
        get announcement list / get one announcement
        """
        announcement_id = request.GET.get("id")
        if announcement_id:
            try:
                announcement = Announcement.objects.get(id=announcement_id)
                return self.success(AnnouncementSerializer(announcement).data)
            except Announcement.DoesNotExist:
                return self.error("Announcement does not exist")
        announcement = Announcement.objects.all().order_by("-create_time")
        if request.GET.get("visible") == "true":
            announcement = announcement.filter(visible=True)
        return self.success(self.paginate_data(request, announcement, AnnouncementSerializer))

    @super_admin_required
    def delete(self, request):
        if request.GET.get("id"):
            ann_id = request.GET["id"]
            
            # Get title before deletion
            try:
                announcement = Announcement.objects.get(id=ann_id)
                ann_title = announcement.title
                announcement.delete()
                
                # Log announcement deletion
                AdminActivityLog.log(
                    request=request,
                    action='DELETE',
                    resource_type='Announcement',
                    resource_id=ann_id,
                    resource_name=ann_title
                )
            except Announcement.DoesNotExist:
                pass
        
        return self.success()
