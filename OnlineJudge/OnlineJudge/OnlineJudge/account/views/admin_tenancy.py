from django.db import transaction, IntegrityError
from django.db.models import Q
from django.contrib.auth.hashers import make_password
from rest_framework import status

from utils.api import APIView, validate_serializer
from ..decorators import super_admin_required, admin_role_required, org_admin_required, batch_admin_required
from ..models import User, UserProfile, Organization, Batch, AdminType, ProblemPermission, OrganizationAdmin, BatchAdmin
from ..serializers import OrganizationSerializer, BatchSerializer, BulkUserImportSerializer
from ..models_activity import AdminActivityLog

class OrganizationAdminAPI(APIView):
    @super_admin_required
    def post(self, request):
        """
        Create Organization (Super Admin Only)
        """
        data = request.data
        if Organization.objects.filter(slug=data.get("slug")).exists():
            return self.error("Organization slug already exists")
        
        org = Organization.objects.create(
            name=data["name"],
            slug=data["slug"],
            logo=data.get("logo"),
            description=data.get("description"),
            created_by=request.user
        )
        return self.success(OrganizationSerializer(org).data)

    @admin_role_required
    def get(self, request):
        """
        List Organizations
        """
        org_id = request.GET.get("id")
        if org_id:
            try:
                org = Organization.objects.get(id=org_id)
                # Check permission: Super Admin or Org Admin of this org
                if not request.user.is_org_admin(org):
                    return self.error("Permission denied")
                return self.success(OrganizationSerializer(org).data)
            except Organization.DoesNotExist:
                return self.error("Organization does not exist")

        # Regular admins only see their own orgs
        orgs = request.user.get_managed_organizations()
        return self.success(OrganizationSerializer(orgs, many=True).data)

    @super_admin_required
    def put(self, request):
        """Edit Organization."""
        data = request.data
        org_id = data.get("id")
        try:
            org = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return self.error("Organization does not exist")
        org.name = data.get("name", org.name)
        if data.get("slug"):
            org.slug = data["slug"]
        org.description = data.get("description", org.description)
        org.logo = data.get("logo", org.logo)
        org.save()
        return self.success(OrganizationSerializer(org).data)

    @super_admin_required
    def delete(self, request):
        """Delete Organization."""
        org_id = request.GET.get("id")
        try:
            org = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return self.error("Organization does not exist")
        org.delete()
        return self.success()

class BatchAdminAPI(APIView):
    @admin_role_required
    def post(self, request):
        """
        Create Batch
        """
        data = request.data
        org_id = data.get("organization_id")
        try:
            org = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return self.error("Organization does not exist")

        if not request.user.is_org_admin(org):
            return self.error("Permission denied to create batch in this organization")

        slug = data.get("slug", "").strip()
        if not slug:
            import uuid as _uuid
            slug = _uuid.uuid4().hex[:12]

        if Batch.objects.filter(organization=org, slug=slug).exists():
            return self.error("Batch slug already exists in this organization")

        batch = Batch.objects.create(
            organization=org,
            name=data["name"],
            slug=slug,
            description=data.get("description"),
            created_by=request.user
        )
        return self.success(BatchSerializer(batch).data)

    @admin_role_required
    def get(self, request):
        """
        List Batches — supports organization_id filtering and keyword search.
        """
        batch_id = request.GET.get("id")
        if batch_id:
            try:
                batch = Batch.objects.get(id=batch_id)
                if not request.user.is_batch_admin(batch):
                    return self.error("Permission denied")
                return self.success(BatchSerializer(batch).data)
            except Batch.DoesNotExist:
                return self.error("Batch does not exist")

        batches = request.user.get_managed_batches()

        # Filter by organization
        org_id = request.GET.get("organization_id")
        if org_id:
            batches = batches.filter(organization_id=org_id)

        # Keyword search
        keyword = request.GET.get("keyword", "").strip()
        if keyword:
            batches = batches.filter(Q(name__icontains=keyword) | Q(slug__icontains=keyword))

        return self.success(BatchSerializer(batches, many=True).data)

    @admin_role_required
    def put(self, request):
        """Edit a batch."""
        data = request.data
        batch_id = data.get("id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")
        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied")
        batch.name = data.get("name", batch.name)
        if data.get("slug"):
            batch.slug = data["slug"]
        batch.description = data.get("description", batch.description)
        batch.save()
        return self.success(BatchSerializer(batch).data)

    @admin_role_required
    def delete(self, request):
        """Delete a batch."""
        batch_id = request.GET.get("id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")
        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied")
        batch.delete()
        return self.success()

class BulkUserCreateAPI(APIView):
    @validate_serializer(BulkUserImportSerializer)
    @admin_role_required
    def post(self, request):
        """
        Bulk Onboard Students via CSV Data
        Fields: username, real_name, email, password, batch_slug
        """
        data = request.data
        batch_slug = data["batch_slug"]
        users_data = data["users"]

        try:
            batch = Batch.objects.get(slug=batch_slug)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")

        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied to add users to this batch")

        user_list = []
        user_profiles = []
        
        try:
            with transaction.atomic():
                for user_data in users_data:
                    # Expecting at least 4 fields: username, real_name, email, password
                    # If 5th (batch_slug) is provided in array, use it to override if needed, 
                    # but we use the main batch_slug for simplicity as requested.
                    if len(user_data) < 4:
                        continue
                        
                    username = user_data[0].strip().lower()
                    real_name = user_data[1].strip()
                    email = user_data[2].strip().lower()
                    password = user_data[3].strip()

                    if User.objects.filter(username=username).exists():
                        raise Exception(f"Username {username} already exists")

                    user = User.objects.create(
                        username=username,
                        email=email,
                        password=make_password(password)
                    )
                    
                    # UserProfile is created automatically by signal, so we fetch and update
                    profile = user.userprofile
                    profile.real_name = real_name
                    profile.organization = batch.organization
                    profile.save()
                    profile.batches.add(batch)
                    
                    user_list.append(username)

                AdminActivityLog.log(
                    request=request,
                    action='IMPORT',
                    resource_type='BatchUser',
                    details={'batch': batch.name, 'count': len(user_list), 'usernames': user_list}
                )
                
            return self.success({"count": len(user_list)})
        except Exception as e:
            return self.error(str(e))


class OrgAdminMemberAPI(APIView):
    """Manage Organization Admin members: search, appoint, remove, create-new."""

    @super_admin_required
    def get(self, request):
        """Search users by keyword (username, email, real_name)."""
        keyword = request.GET.get("keyword", "").strip()
        if not keyword or len(keyword) < 2:
            return self.success([])
        users = User.objects.filter(
            Q(username__icontains=keyword) |
            Q(email__icontains=keyword)
        )[:10]
        results = []
        for u in users:
            real_name = ""
            try:
                real_name = u.userprofile.real_name or ""
            except Exception:
                pass
            results.append({
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "real_name": real_name
            })
        return self.success(results)

    @super_admin_required
    def post(self, request):
        """Appoint an existing user as org admin, or create a new user and appoint."""
        data = request.data
        org_id = data.get("organization_id")
        try:
            org = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return self.error("Organization does not exist")

        # If user_id is provided, appoint existing user
        user_id = data.get("user_id")
        if user_id:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return self.error("User does not exist")
            # Create the OrganizationAdmin record
            _, created = OrganizationAdmin.objects.get_or_create(
                user=user, organization=org,
                defaults={"role": data.get("role", "Manager")}
            )
            if not created:
                return self.error("User is already an admin of this organization")
            return self.success({"id": _.id, "user": {"id": user.id, "username": user.username}, "role": _.role})

        # Otherwise, create a new user and appoint
        username = data.get("username", "").strip().lower()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "").strip()
        real_name = data.get("real_name", "").strip()

        if not username or not email or not password:
            return self.error("Username, email, and password are required to create a new user")

        if User.objects.filter(username=username).exists():
            return self.error(f"Username '{username}' already exists")
        if User.objects.filter(email=email).exists():
            return self.error(f"Email '{email}' already taken")

        try:
            with transaction.atomic():
                user = User.objects.create(
                    username=username,
                    email=email,
                    password=make_password(password),
                    admin_type=AdminType.ADMIN
                )
                profile, _ = UserProfile.objects.get_or_create(user=user)
                if real_name:
                    profile.real_name = real_name
                    profile.save()
                admin_record = OrganizationAdmin.objects.create(
                    user=user, organization=org, role=data.get("role", "Manager")
                )
            return self.success({
                "id": admin_record.id,
                "user": {"id": user.id, "username": user.username},
                "role": admin_record.role,
                "created_new_user": True
            })
        except Exception as e:
            return self.error(str(e))

    @super_admin_required
    def delete(self, request):
        """Remove an org admin by OrganizationAdmin record id."""
        admin_id = request.GET.get("id")
        if not admin_id:
            return self.error("Missing admin record id")
        try:
            record = OrganizationAdmin.objects.get(id=admin_id)
            record.delete()
            return self.success()
        except OrganizationAdmin.DoesNotExist:
            return self.error("Admin record not found")


class OrgAdminListAPI(APIView):
    """List all admins for a given organization."""

    @super_admin_required
    def get(self, request):
        org_id = request.GET.get("organization_id")
        if not org_id:
            return self.error("Missing organization_id")
        try:
            org = Organization.objects.get(id=org_id)
        except Organization.DoesNotExist:
            return self.error("Organization does not exist")
        admins = OrganizationAdmin.objects.filter(organization=org).select_related("user")
        results = []
        for a in admins:
            results.append({
                "id": a.id,
                "user": {"id": a.user.id, "username": a.user.username},
                "role": a.role
            })
        return self.success(results)
class BatchAdminMemberAPI(APIView):
    """Manage Batch Admin members: search, appoint, remove, create-new."""

    @admin_role_required
    def get(self, request):
        """Search users."""
        keyword = request.GET.get("keyword", "").strip()
        if not keyword or len(keyword) < 2:
            return self.success([])
        users = User.objects.filter(
            Q(username__icontains=keyword) |
            Q(email__icontains=keyword)
        )[:10]
        results = []
        for u in users:
            real_name = ""
            try:
                real_name = u.userprofile.real_name or ""
            except Exception:
                pass
            results.append({
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "real_name": real_name
            })
        return self.success(results)

    @admin_role_required
    def post(self, request):
        """Appoint an existing user as batch admin, or create a new user and appoint."""
        data = request.data
        batch_id = data.get("batch_id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")

        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied to manage this batch")

        # If user_id is provided, appoint existing user
        user_id = data.get("user_id")
        if user_id:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return self.error("User does not exist")
            
            _, created = BatchAdmin.objects.get_or_create(
                user=user, batch=batch,
                defaults={"role": data.get("role", "Manager")}
            )
            if not created:
                return self.error("User is already a manager of this batch")
            return self.success({"id": _.id, "user": {"id": user.id, "username": user.username}, "role": _.role})

        # Otherwise, create a new user and appoint
        username = data.get("username", "").strip().lower()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "").strip()
        real_name = data.get("real_name", "").strip()

        if not username or not email or not password:
            return self.error("Username, email, and password are required to create a new user")

        if User.objects.filter(username=username).exists():
            return self.error(f"Username '{username}' already exists")
        if User.objects.filter(email=email).exists():
            return self.error(f"Email '{email}' already taken")

        try:
            with transaction.atomic():
                user = User.objects.create(
                    username=username,
                    email=email,
                    password=make_password(password),
                    admin_type=AdminType.ADMIN
                )
                profile, _ = UserProfile.objects.get_or_create(user=user)
                if real_name:
                    profile.real_name = real_name
                    profile.save()
                
                # Automatically link user to the organization
                profile.organization = batch.organization
                profile.save()

                admin_record = BatchAdmin.objects.create(
                    user=user, batch=batch, role=data.get("role", "Manager")
                )
            return self.success({
                "id": admin_record.id,
                "user": {"id": user.id, "username": user.username},
                "role": admin_record.role,
                "created_new_user": True
            })
        except Exception as e:
            return self.error(str(e))

    @admin_role_required
    def delete(self, request):
        """Remove a batch admin by BatchAdmin record id."""
        admin_id = request.GET.get("id")
        if not admin_id:
            return self.error("Missing admin record id")
        try:
            record = BatchAdmin.objects.get(id=admin_id)
            if not request.user.is_batch_admin(record.batch):
                return self.error("Permission denied")
            record.delete()
            return self.success()
        except BatchAdmin.DoesNotExist:
            return self.error("Admin record not found")


class BatchAdminListAPI(APIView):
    """List all admins for a given batch."""

    @admin_role_required
    def get(self, request):
        batch_id = request.GET.get("batch_id")
        if not batch_id:
            return self.error("Missing batch_id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")
        
        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied")

        admins = BatchAdmin.objects.filter(batch=batch).select_related("user")
        results = []
        for a in admins:
            results.append({
                "id": a.id,
                "user": {"id": a.user.id, "username": a.user.username},
                "role": a.role
            })
        return self.success(results)


class BatchStudentsAPI(APIView):
    """List students enrolled in a batch."""

    @admin_role_required
    def get(self, request):
        batch_id = request.GET.get("batch_id")
        if not batch_id:
            return self.error("Missing batch_id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")

        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied")

        students_qs = UserProfile.objects.filter(batches=batch).select_related("user").order_by("-user__create_time")

        data = self.paginate_data(request, students_qs)
        
        results = []
        for profile in data["results"]:
            results.append({
                "id": profile.user.id,
                "username": profile.user.username,
                "email": profile.user.email,
                "real_name": profile.real_name or "",
                "submission_number": profile.submission_number,
                "accepted_number": profile.accepted_number,
                "create_time": profile.user.create_time.isoformat() if profile.user.create_time else None
            })
        
        data["results"] = results
        data["batch_total"] = students_qs.count()
        return self.success(data)


class BatchContestsAPI(APIView):
    """List contests that target a specific batch."""

    @admin_role_required
    def get(self, request):
        from contest.models import Contest
        batch_id = request.GET.get("batch_id")
        if not batch_id:
            return self.error("Missing batch_id")
        try:
            batch = Batch.objects.get(id=batch_id)
        except Batch.DoesNotExist:
            return self.error("Batch does not exist")

        if not request.user.is_batch_admin(batch):
            return self.error("Permission denied")

        contests = Contest.objects.filter(target_batches=batch).order_by("-start_time")
        results = []
        for c in contests:
            results.append({
                "id": c.id,
                "title": c.title,
                "start_time": c.start_time.isoformat() if c.start_time else None,
                "end_time": c.end_time.isoformat() if c.end_time else None,
                "status": str(c.status),
                "visible": c.visible
            })
        return self.success(results)

