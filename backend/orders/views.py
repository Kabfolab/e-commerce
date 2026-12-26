import requests
import os
from decimal import Decimal
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from .models import Order
from .emails import send_email
from products.models import Product

PAYSTACK_SECRET_KEY = os.environ.get("PAYSTACK_SECRET_KEY")

def format_items_html(items):
    if not isinstance(items, list):
        return str(items)
    rows = []
    for i in items:
        if isinstance(i, dict):
            product_id = i.get('product') or i.get('product_id') or i.get('id')
            quantity = i.get('quantity', 1)
            price = i.get('price', '')
            name = i.get('name')
            if not name and product_id:
                product = Product.objects.filter(id=product_id).first()
                name = product.name if product else f"Product #{product_id}"
            rows.append(f"<li>{name} x{quantity} - ₦{price}</li>")
        else:
            rows.append(f"<li>{i}</li>")
    return "".join(rows)

def calculate_cart(items):
    if not isinstance(items, list) or len(items) == 0:
        return None, None, "Cart is empty"

    calculated_total = Decimal("0")
    clean_items = []

    for item in items:
        if not isinstance(item, dict):
            return None, None, "Invalid cart item"

        product_id = item.get('product') or item.get('product_id') or item.get('id')
        quantity = item.get('quantity') or item.get('qty') or 1

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return None, None, "Invalid quantity"

        if quantity < 1:
            return None, None, "Quantity must be at least 1"

        product = Product.objects.filter(id=product_id).first()
        if not product:
            return None, None, f"Product {product_id} not found"

        price = Decimal(str(product.price))
        line_total = price * quantity
        calculated_total += line_total

        clean_items.append({
            "product": product.id,
            "name": product.name,
            "price": str(price),
            "quantity": quantity,
            "line_total": str(line_total),
        })

    return int(calculated_total), clean_items, None

@api_view(['POST'])
@permission_classes([AllowAny])
def preview_order(request):
    total, clean_items, error = calculate_cart(request.data.get('items', []))
    if error:
        return Response({"error": error}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "total": total,
        "items": clean_items,
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def create_order(request):
    data = request.data
    name = data.get('full_name') or data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    address = data.get('address')
    items = data.get('items', [])

    if not all([name, email, phone, address]):
        return Response(
            {"error": "Missing name, email, phone or address"},
            status=status.HTTP_400_BAD_REQUEST
        )

    total, clean_items, error = calculate_cart(items)
    if error:
        return Response({"error": error}, status=status.HTTP_400_BAD_REQUEST)

    order = Order.objects.create(
        user=request.user if request.user.is_authenticated else None,
        status='pending',
        name=name,
        email=email,
        phone=phone,
        address=address,
        total=total,
        paystack_ref="temp",
        items=clean_items,
    )

    headers = {
        "Authorization": f"Bearer {PAYSTACK_SECRET_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "email": email,
        "amount": total * 100,
        "reference": f"ORDER-{order.id}",
        "callback_url": "https://e-commerce-project-eta-lyart.vercel.app/verify",
    }

    try:
        r = requests.post(
            "https://api.paystack.co/transaction/initialize",
            json=payload,
            headers=headers,
            timeout=20
        )
        pay_data = r.json()
    except Exception as e:
        return Response(
            {"error": f"Paystack connection failed: {str(e)}"},
            status=status.HTTP_502_BAD_GATEWAY
        )

    if not pay_data.get("status"):
        return Response(
            {"error": pay_data.get("message", "Paystack init failed")},
            status=status.HTTP_400_BAD_REQUEST
        )

    order.paystack_ref = pay_data["data"]["reference"]
    order.save()

    return Response({
        "order_id": order.id,
        "total": order.total,
        "items": clean_items,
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
    reference = reference or request.query_params.get('reference') or request.query_params.get('trxref')

    if not reference:
        return Response({"error": "No reference provided"}, status=status.HTTP_400_BAD_REQUEST)

    headers = {"Authorization": f"Bearer {PAYSTACK_SECRET_KEY}"}
    try:
        r = requests.get(
            f"https://api.paystack.co/transaction/verify/{reference}",
            headers=headers,
            timeout=20
        )
        pay_data = r.json()
    except Exception as e:
        return Response(
            {"error": f"Paystack verify failed: {str(e)}"},
            status=status.HTTP_502_BAD_GATEWAY
        )

    if not pay_data.get("status"):
        return Response({"error": "Verification failed"}, status=status.HTTP_400_BAD_REQUEST)

    pay_status = pay_data["data"]["status"]
    paid_amount = pay_data["data"]["amount"]

    try:
        order = Order.objects.get(paystack_ref=reference)
        was_paid = order.status == "paid"
        expected_amount = order.total * 100

        if pay_status == "success" and paid_amount == expected_amount:
            order.status = "paid"
        else:
            order.status = "failed"
        order.save()

        if order.status == "paid" and not was_paid:
            items_html = format_items_html(order.items)
            send_email(
                settings.ADMIN_EMAIL,
                f"New Paid Order #{order.id} - ₦{order.total:,}",
                f"<h2>New Paid Order #{order.id}</h2><p><b>Name:</b> {order.name}</p><p><b>Phone:</b> {order.phone}</p><p><b>Email:</b> {order.email}</p><p><b>Address:</b> {order.address}</p><p><b>Total:</b> ₦{order.total:,}</p><p><b>Ref:</b> {order.paystack_ref}</p><h3>Items</h3><ul>{items_html}</ul>"
            )
            send_email(
                order.email,
                f"Order Confirmed #{order.id}",
                f"<h2>Thank you, {order.name}!</h2><p>Your payment of ₦{order.total:,} was successful.</p><p>We will deliver to: {order.address}</p><p>Phone: {order.phone}</p><h3>Items</h3><ul>{items_html}</ul>"
            )
    except Order.DoesNotExist:
        pass

    return Response({
        "status": pay_status,
        "data": pay_data["data"]
    })
