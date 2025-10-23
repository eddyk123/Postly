from django.contrib import admin
from .models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "reviewer", "reviewee", "rating", "is_approved", "created_at")
    search_fields = ("reviewer__username", "reviewee__username", "text")
    list_filter = ("is_approved", "rating", "created_at")