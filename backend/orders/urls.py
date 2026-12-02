from django.urls import path
from .views import create_order, list_orders, verify_payment

urlpatterns = [
    path('', create_order, name='create_order'),  # POST /api/orders/
    path('list/', list_orders, name='list_orders'), # GET /api/orders/list/
    # Verify - with slash (your frontend uses this)
    path('verify/<str:reference>/', verify_payment, name='verify_payment'), # GET /api/orders/verify/<ref>/
    # Verify - WITHOUT slash (your manual test used this - was 404 before)
    path('verify/<str:reference>', verify_payment, name='verify_payment_no_slash'),
    # Verify - query style ?reference=ORDER-4 (backup)
    path('verify/', verify_payment, name='verify_payment_query'),
    path('verify', verify_payment, name='verify_payment_query_no_slash'),
]
