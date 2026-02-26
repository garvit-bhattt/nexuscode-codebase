from utils.api import APIView, validate_serializer
from account.decorators import login_required
from .models import NexusProject
from .serializers import NexusProjectSerializer, CreateNexusProjectSerializer, UpdateNexusProjectSerializer

class NexusProjectAPI(APIView):
    @login_required
    def get(self, request):
        project_id = request.GET.get("id")
        if project_id:
            try:
                project = NexusProject.objects.get(id=project_id, user=request.user)
                return self.success(NexusProjectSerializer(project).data)
            except NexusProject.DoesNotExist:
                return self.error("Project not found")
        
        projects = NexusProject.objects.filter(user=request.user)
        return self.success(self.paginate_data(request, projects, NexusProjectSerializer))

    @login_required
    @validate_serializer(CreateNexusProjectSerializer)
    def post(self, request):
        data = request.data
        project = NexusProject.objects.create(
            user=request.user,
            title=data.get("title", "Untitled Project"),
            problem_id=data.get("problem_id"),
            language=data["language"],
            code=data["code"]
        )
        return self.success(NexusProjectSerializer(project).data)

    @login_required
    @validate_serializer(UpdateNexusProjectSerializer)
    def patch(self, request):
        data = request.data
        project_id = request.GET.get("id")
        if not project_id:
            return self.error("Project ID required")
        
        try:
            project = NexusProject.objects.get(id=project_id, user=request.user)
        except NexusProject.DoesNotExist:
            return self.error("Project not found")
        
        if "title" in data:
            project.title = data["title"]
        if "code" in data:
            project.code = data["code"]
        if "language" in data:
            project.language = data["language"]
        if "settings" in data:
            project.settings = data["settings"]
            
        project.save()
        return self.success(NexusProjectSerializer(project).data)

    @login_required
    def delete(self, request):
        project_id = request.GET.get("id")
        if not project_id:
            return self.error("Project ID required")
        
        NexusProject.objects.filter(id=project_id, user=request.user).delete()
        return self.success("Success")
