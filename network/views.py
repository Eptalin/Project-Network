import json
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.core import serializers
from django.core.paginator import Paginator
from django.db import IntegrityError
from django.http import JsonResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse

from .models import User, Post

# Serve the SPA
def index(request):
    return render(request, "network/index.html")


# Add new posts to the database
@login_required
def post(request):
    
    # Must be via POST method
    if request.method != "POST":
        return JsonResponse({"message": "POST reqeust required."}, status=400)
    
    # Ensure the body is not blank
    body = json.loads(request.body)
    if body == '':
        return JsonResponse({"message": "Body content required."}, status=400)
    
    # Create and save new post
    post = Post(
        poster=request.user,
        body=body
    )
    post.save()

    return JsonResponse({"message": "Posted!"}, status=201)


# Send paginated posts as JSON
def feed(request, feed):
    
    # Filter posts based on feed:
    if feed == "all":
        input_posts = Post.objects.all()
    elif feed == "following":
        input_posts = Post.objects.filter(poster__in=request.user.following.all())
    elif feed.startswith("user"):
        try:
            username = request.GET.get("username")
            user = User.objects.get(username=username)
            input_posts = Post.objects.filter(poster=user)
        except User.DoesNotExist:
            return JsonResponse({"message": "User not found."}, status=400)
    else:
        return JsonResponse({"message": "Invalid feed"}, status=400)
    
    # Return posts in reverse chronological order:
    input_posts = input_posts.order_by("-timestamp").all()

    # Paginate posts into groups of 10 and grab the requested page
    paginator = Paginator(input_posts, 10)
    page_number = request.GET.get("page") or 1
    page_obj = paginator.get_page(page_number)

    # Get the maximum page number
    max_page = paginator.num_pages

    # Create dictionary to return
    page = {"current_page": page_number, "max_page": max_page, "posts": [post.serialize() for post in page_obj.object_list]}

    return JsonResponse(page, status=200, safe=False)



# Send user profile info as JSON
def profile(request):
    try:
        username = request.GET.get("username")
        profile = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"message": "User not found."}, status=400)
    return JsonResponse({'profile': profile.serialize()}, status=200)


# Edit / Follow Users
@login_required
def user(request, user_id):
    if request.method != "PUT":
        return JsonResponse({"message": "Request method must be PUT"}, status=400)

    # Store the user and request in variables
    data = json.loads(request.body)
    user = request.user
    
    # Update a user's profile information
    if data['action'] == "edit_profile":
        user.bio = data['bio']
        user.display_name = data['display_name']
        user.save()
        return JsonResponse({"profile": user.serialize(), "message": "Profile updated successfully."}, status=200)
    
    # Add a profile to the users 'following' list
    if data['action'] == "follow":
        # Query for the requested profile
        try:
            profile = User.objects.get(pk=user_id)
        except:
            return JsonResponse({"message": "User not found."}, status=400)
        
        # Add/Remove the profile from the user's following list
        if profile in user.following.all():
            user.following.remove(profile)
            user.save()
            message = "Followed user."
        else:
            user.following.add(profile)
            user.save()
            message = "Unfollowed user."
        return JsonResponse({"profile": profile.serialize(), "message": message}, status=200)
    
    # Error
    return JsonResponse({"message": "Requests require an action property."}, status=400)
            
            
# Edit/Like posts
@login_required
def edit(request, post_id):
    if request.method != "PUT":
        return JsonResponse({"message": "PUT request required."}, status=400)
    
    # Retrieve the post if it exists
    try: 
        post = Post.objects.get(pk=post_id)
    except:
        return JsonResponse({"message": "Post not found."}, status=404)
    
    data = json.loads(request.body)
    # Edit -- Ensure the request user is the post owner
    if request.user == post.poster and data.get("body") is not None:
        post.body = data["body"]
        post.edited = True
        post.save()
        return JsonResponse({"post": post.serialize(), "message": "Post updated successfully."}, status=200)
    
    # Like -- Add/Remove user from post's likes list
    if data.get("like") is not None:
        user = request.user
        if user in post.likes.all():
            post.likes.remove(user)
            post.save()
            message = 'Unliked post.'
        else:
            post.likes.add(user)
            post.save()
            message = 'Liked post.'
        return JsonResponse({"post": post.serialize(), "message": message}, status=200)
    
    return JsonResponse({"message": "User unauthorised."}, status=403)
    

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
