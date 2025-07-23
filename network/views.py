import json
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db import IntegrityError
from django.http import JsonResponse, HttpResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse

from .models import User, Post


def index(request):
    return render(request, "network/index.html")


# TODO: Add new posts to the database
@login_required
def post(request):
    pass


# TODO: Send paginated posts as JSON
def feed(request, feed):
    
    # Filter posts based on feed:
    if feed == "all":
        posts = Post.objects.all()
    elif feed == "following":
        posts = Post.objects.filter(poster__in=request.user.following.all())
    elif feed.startswith("user"):
        try:
            username = feed.split("/")[1]
            user = User.objects.get(username=username)
            posts = Post.objects.filter(poster=user)
        except User.DoesNotExist():
            return JsonResponse({"error": "User not found."}, status=400)
    else:
        return JsonResponse({"error": "Invalid feed"}, status=400)
    
    # Return posts in reverse chronological order:
    posts = posts.order_by("-timestamp").all()

    # Paginate posts into groups of 10
    # paginator = Paginator(posts, 10)
    # page_number = request.GET.get("page")
    # page_obj = paginator.get_page(page_number)


    return JsonResponse([post.serialize() for post in posts], safe=False)


# TODO: Send user profile info as JSON
@login_required
def profile(reqeust):
    pass


def login_view(request):
    if request.method == "POST":

        # Attempt to sign user in
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        # Check if authentication successful
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "network/index.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "network/index.html")


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]

        # Ensure password matches confirmation
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if password != confirmation:
            return render(request, "network/index.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.save()
        except IntegrityError:
            return render(request, "network/index.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/index.html")
