#  Natural Healing  Medicine 

A full-stack e-commerce web application for natural healing products, with product browsing, cart, checkout, and online payment.

Live Demo: https://e-commerce-project-eta-lyart.vercel.app/
Backend API:https://e-commerce-svyy.onrender.com/api/auth/register/
login demo: username: test123@gmail.com; password: test123456

## Screenshots

| Homepage | Shop |
| --- | --- |
| <img src="homepage.jpg" width="300"> | <img src="shop.jpg" width="300"> |

| Cart | Checkout |
| --- | --- |
| <img src="cart.jpg" width="300"> | <img src="checkout.jpg" width="300"> |

| Paystack Payment |
| --- |
| <img src="paystack.jpg" width="300"> |

## Features

- Browse and search natural healing products
- Product detail pages with images, price, and description
- Shopping cart with quantity update and item removal
- Checkout with customer and delivery information
- Delivery fee calculation based on location
- Online payment with Paystack
- Order confirmation after successful payment
- Admin dashboard for managing products and orders
- Separate frontend and backend deployment with CORS configuration

## Tech Stack

- **Frontend:** Next.js (React), JavaScript - deployed on Vercel
- **Backend:** Python, Django, Django REST Framework - deployed on Render
- **Database:** PostgreSQL (Neon)
- **Media Storage:** Cloudinary (product images)
- **Payments:** Paystack
- **Email:** Resend

## Architecture

- Next.js frontend hosted on Vercel communicates with the Django REST API on Render
- PostgreSQL database hosted on Neon
- Product images stored on Cloudinary, since Render storage is temporary
- Paystack handles secure card, transfer, and USSD payments

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products/` | List all products |
| GET | `/api/products/<id>/` | Get single product |
| POST | `/api/orders/` | Create order |
| POST | `/api/payments/verify/` | Verify Paystack payment |


## Author

  Idrees Afolabi Olagoke
- GitHub: https://github.com/kabfolab
