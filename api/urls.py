from django.urls import path
from .views import BookListCreate, BookRetrieveUpdateDestroy, LoginView

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('books/', BookListCreate.as_view(), name='book-list-create'),
    path('books/<int:pk>/', BookRetrieveUpdateDestroy.as_view(), name='book-detail'),
]