from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    following = models.ManyToManyField("User", blank=True, related_name="followers")
    display_name = models.CharField(max_length=30, blank=True)
    join_date = models.DateField(auto_now_add=True)
    bio = models.TextField(max_length=600, blank=True)

    # Define how the data will look as JSON
    def serialize(self):
        return {
            "id": self.id,
            "username": self.username,
            "display_name": self.display_name,
            "bio": self.bio,
            "following": [user.username for user in self.following.all()],
            "followers": [user.username for user in self.followers.all()],
            "join_date": self.join_date.strftime("%-d %b '%y")
        }


class Post(models.Model):
    poster = models.ForeignKey("User", on_delete=models.CASCADE, related_name="posts")
    body = models.TextField(max_length=280, blank=False)
    timestamp = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField("User", blank=True, related_name="liked_posts")
    edited = models.BooleanField(default=False)

    def serialize(self):
        return {
            "id": self.id,
            "poster": self.poster.username,
            "display_name": self.poster.display_name,
            "body": self.body,
            "timestamp": self.timestamp.strftime("%-d %b '%y, %H:%M"),
            "likes": [user.username for user in self.likes.all()],
            "edited": self.edited
        }