import requests
import os
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Order

PAYSTACK_SECRET_KEY = os.environ.get("PAYSTACK_SECRET_KEY")

@api_view(['POST'])
@permission_classes([AllowAny])
def create_order(request):
    data = request.data

    name = data.get('full_name') or data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    address = data.get('address')
    total = data.get('total')
    items = data.get('items', [])

    if not all([name, email, phone, address, total]):
        return Response({"error": "Missing name, email, phone, address or total"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        total = int(total)
    except:
        return Response({"error": "Total must be a number"}, status=status.HTTP_400_BAD_REQUEST)

    # 1. Create order first with a temp ref - we will update after Paystack
    order = Order.objects.create(
        user=request.user if request.user.is_authenticated else None,
        status='pending',
        name=name,
        email=email,
        phone=phone,
        address=address,
        total=total,
        paystack_ref="temp",
        items=items,
    )

    # 2. Init Paystack - amount must be in kobo
    headers = {
        "Authorization": f"Bearer {PAYSTACK_SECRET_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "email": email,
        "amount": total * 100,  # kobo
        "reference": f"ORDER-{order.id}",
        "callback_url": "https://e-commerce-project-eta-lyart.vercel.app/verify",
    }

    try:
        r = requests.post("https://api.paystack.co/transaction/initialize", json=payload, headers=headers, timeout=20)
        pay_data = r.json()
    except Exception as e:
        return Response({"error": f"Paystack connection failed: {str(e)}"}, status=status.HTTP_502_BAD_GATEWAY)

    if not pay_data.get("status"):
        return Response({"error": pay_data.get("message", "Paystack init failed")}, status=status.HTTP_400_BAD_REQUEST)

    # 3. Save real reference and return URL to frontend
    order.paystack_ref = pay_data["data"]["reference"]
    order.save()

    return Response({
        "order_id": order.id,
        "authorization_url": pay_data["data"]["authorization_url"],
        "reference": pay_data["data"]["reference"],
    }, status=status.HTTP_201_CREATED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_orders(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    data = []
    for o in orders:
        data.append({
            "id": o.id,
            "name": o.name,
            "email": o.email,
            "phone": o.phone,
            "address": o.address,
            "total": o.total,
            "status": o.status,
            "paystack_ref": o.paystack_ref,
            "items": o.items,
            "created_at": o.created_at,
        })
    return Response(data)

@api_view(['GET'])
@permission_classes([AllowAny])
def verify_payment(request, reference=None):
    # FIX: Accept reference from URL path (/verify/ORDER-3/)
    # AND from query (?reference=ORDER-3) - both now work
    reference = reference or request.query_params.get('reference') or request.query_params.get('trxref')

    if not reference:
        return Response({"error": "No reference provided"}, status=status.HTTP_400_BAD_REQUEST)

    headers = {"Authorization": f"Bearer {PAYSTACK_SECRET_KEY}"}
    try:
        r = requests.get(f"https://api.paystack.co/transaction/verify/{reference}", headers=headers, timeout=20)
        pay_data = r.json()
    except Exception as e:
        return Response({"error": f"Paystack verify failed: {str(e)}"}, status=status.HTTP_502_BAD_GATEWAY)

    if not pay_data.get("status"):
        return Response({"error": "Verification failed"}, status=status.HTTP_400_BAD_REQUEST)

    pay_status = pay_data["data"]["status"]
    try:
        order = Order.objects.get(paystack_ref=reference)
        if pay_status == "success":
            order.status = "paid"
        else:
            order.status = "failed"
        order.save()
    except Order.DoesNotExist:
        pass

    return Response({
        "status": pay_status,
        "data": pay_data["data"]
    })
