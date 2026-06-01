from utils.api import APIView
from account.decorators import admin_role_required
from auditlog.models import LogEntry
from account.models_activity import AdminActivityLog


class AuditLogAPI(APIView):
    @admin_role_required
    def get(self, request):
        """
        Get recent audit log entries for the admin dashboard.
        Combines django-auditlog and AdminActivityLog for comprehensive tracking.
        """
        limit = int(request.GET.get("limit", 50))
        offset = int(request.GET.get("offset", 0))
        
        result = []
        
        # Get entries from django-auditlog (model changes)
        # Use a more efficient query that respects the offset/limit early
        audit_entries = LogEntry.objects.select_related("actor", "content_type").order_by("-timestamp")[offset:offset + limit]
        for entry in audit_entries:
            result.append({
                "id": f"audit_{entry.id}",
                "timestamp": entry.timestamp.isoformat(),
                "actor": entry.actor.username if entry.actor else "System",
                "action": entry.get_action_display(),
                "model": entry.content_type.model.title() if entry.content_type else "Unknown",
                "object_repr": entry.object_repr,
                "details": entry.changes_dict if hasattr(entry, 'changes_dict') else {},
                "source": "auditlog",
                "ip_address": None,
            })
        
        # Get entries from AdminActivityLog (logins, custom actions)
        activity_entries = AdminActivityLog.objects.order_by("-timestamp")[offset:offset + limit]
        for entry in activity_entries:
            result.append({
                "id": f"activity_{entry.id}",
                "timestamp": entry.timestamp.isoformat(),
                "actor": entry.username,
                "action": entry.get_action_display(),
                "model": entry.resource_type or "Session",
                "object_repr": entry.resource_name or entry.action,
                "details": entry.details,
                "source": "activity",
                "ip_address": entry.ip_address,
            })
        
        # Sort combined results by timestamp (newest first)
        result.sort(key=lambda x: x["timestamp"], reverse=True)
        
        # Final slice
        result = result[:limit]
        
        # For total, use a faster approximation if counts are too high
        total = LogEntry.objects.count() + AdminActivityLog.objects.count()
        
        return self.success({
            "entries": result,
            "total": total
        })
