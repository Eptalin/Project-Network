
from django.urls import path, re_path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),

    # API Routes
    path("posts", views.post, name="post"),
    path("posts/<str:feed>", views.feed, name="feed"),
    path("profile", views.profile, name="profile"),

    # Catch-all Route (to prevent issues when users copy & paste from the History API)
    re_path(r'^.*$', views.index)
]
