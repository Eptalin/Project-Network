
from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),

    # API Routes
    path("api/posts", views.post, name="post"),
    path("api/posts/<int:post_id>", views.edit, name="edit"),
    path("api/posts/<str:feed>", views.feed, name="feed"),
    path("api/users", views.profile, name="profile"),
    path("api/users/<int:user_id>", views.user, name="user"),
]
