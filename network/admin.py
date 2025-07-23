from django.contrib import admin

from .models import User, Post

# Customise the admin site:
class UserAdmin(admin.ModelAdmin):
    # Control what appears on the summary screen:
    list_display = ("id", "username", "display_name", "last_login")

class PostAdmin(admin.ModelAdmin):
    list_display = ("id", "poster", "timestamp", "body")

# Register your models here.
admin.site.register(User, UserAdmin)
admin.site.register(Post, PostAdmin)