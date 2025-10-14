from rest_framework import permissions

class IsBidOwner(permissions.BasePermission):
    # a custom permission class that allows only allow owners of a bid to edit or delete it.
    #maybe overkill for know but could be handy for laterw
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.freelancer == request.user
    

class IsContractParty(permissions.BasePermission):
    #ensures only the poster or freelancer of a contract can view the contract
    def has_object_permission(self, request, view, obj):
        return request.user == obj.poster or request.user == obj.freelancer