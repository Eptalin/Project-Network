from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    following = models.ManyToManyField("User", blank=True, related_name="followers")
    display_name = models.CharField(max_length=30, blank=True)

    def serialize(self):
        return {
            "id": self.id,
            "username": self.username,
            "following": [user.username for user in self.following.all()],
            "posts": self.posts.all()
        }

class Post(models.Model):
    poster = models.ForeignKey("User", on_delete=models.CASCADE, related_name="posts")
    body = models.TextField(max_length=280)
    timestamp = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField("User", blank=True, related_name="liked_posts")
    edited = models.BooleanField(default=False)

    def serialize(self):
        return {
            "id": self.id,
            "poster": self.poster,
            "timestamp": self.timestamp.strftime("%-d %b '%y, %H:%M"),
            "likes": [user.username for user in self.likes.all()],
            "edited": self.edited
        }