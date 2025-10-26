from rest_framework import serializers
from .models import Review

from django.contrib.auth import get_user_model


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source="reviewer.username", read_only=True)
    reviewee_name = serializers.CharField(source="reviewee.username", read_only=True)
    reviewee_username = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Review
        fields = [
            "id",
            "reviewer",
            "reviewer_name",
            "reviewee",
            "reviewee_name",
            "reviewee_username",
            "rating",
            "text",
            "created_at",
            "is_approved",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "is_approved",
            "reviewer",
            "reviewer_name",
        ]
        extra_kwargs = {
            "reviewee": {"required": False},
        }

    def validate(self, attrs):
        if self.instance:
            return attrs

        username = attrs.pop("reviewee_username", None)
        reviewee = attrs.get("reviewee")

        if not reviewee and username:
            User = get_user_model()
            try:
                reviewee = User.objects.get(username=username)
            except User.DoesNotExist:
                raise serializers.ValidationError(
                    {"reviewee_username": "User not found."}
                )
            attrs["reviewee"] = reviewee

        if not attrs.get("reviewee"):
            raise serializers.ValidationError(
                {"reviewee": "Please provide a reviewee username."}
            )

        return attrs
