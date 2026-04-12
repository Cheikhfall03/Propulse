from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/agents/', include('agents_app.urls')),
    path('api/projects/', include('projects_app.urls')),
    path('api/login/', views.obtain_auth_token),
]
