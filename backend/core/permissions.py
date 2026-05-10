from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class IsManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'manager'


class IsAdminOrManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'manager']


class IsTechnician(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'technician'


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'customer'


class IsStaffMember(BasePermission):
    """Technician, Manager, or Admin."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['technician', 'manager', 'admin']


class IsOwnerOrStaff(BasePermission):
    """Object-level: owner (customer) or any staff member can access."""
    def has_object_permission(self, request, view, obj):
        if request.user.role in ['admin', 'manager', 'technician']:
            return True
        # For repair orders
        if hasattr(obj, 'customer'):
            return obj.customer == request.user
        # For user objects
        if hasattr(obj, 'id'):
            return obj.id == request.user.id
        return False


class IsRepairCustomer(BasePermission):
    """Object-level: only the repair's customer."""
    def has_object_permission(self, request, view, obj):
        return obj.customer == request.user


class IsAssignedTechnician(BasePermission):
    """Object-level: only the assigned technician."""
    def has_object_permission(self, request, view, obj):
        return obj.technician == request.user


class IsRepairCustomerOrAssignedTechnician(BasePermission):
    """Object-level: customer or assigned tech."""
    def has_object_permission(self, request, view, obj):
        return obj.customer == request.user or obj.technician == request.user
