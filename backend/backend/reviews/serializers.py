from rest_framework import serializers
from .models import Review

class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source="reviewer.username", read_only=True)
    reviewee_name = serializers.CharField(source="reviewee.username", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id", "reviewer", "reviewer_name",
            "reviewee", "reviewee_name",
            "rating", "text", "created_at", "is_approved"
        ]
        read_only_fields = ["id", "created_at", "is_approved", "reviewer", "reviewer_name"]
