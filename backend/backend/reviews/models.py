from django.db import models
from django.conf import settings

class Review(models.Model):
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="given_reviews", on_delete=models.CASCADE
    )
    reviewee = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="received_reviews", on_delete=models.CASCADE
    )
    rating = models.PositiveSmallIntegerField()
    text = models.TextField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)
    is_approved = models.BooleanField(default=True)

    class Meta:
        unique_together = ("reviewer", "reviewee")

    def __str__(self):
        return f"{self.reviewer} -> {self.reviewee} ({self.rating})"