from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExpenseRequestViewSet, UserViewSet

router = DefaultRouter()
router.register(r'expenses', ExpenseRequestViewSet)
router.register(r'users', UserViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
