from django.urls import path
from .views import create_order, preview_order, list_orders, verify_payment

urlpatterns = [
    path('', create_order, name='create_order'),
    path('preview/', preview_order, name='preview_order'),
    path('list/', list_orders, name='list_orders'),
    path('verify/<str:reference>/', verify_payment, name='verify_payment'),
    path('verify/<str:reference>', verify_payment, name='verify_payment_no_slash'),
    path('verify/', verify_payment, name='verify_payment_query'),
    path('verify', verify_payment, name='verify_payment_query_no_slash'),
]
