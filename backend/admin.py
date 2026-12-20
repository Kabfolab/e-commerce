import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()
email = os.environ.get('ADMIN_EMAIL')
password = os.environ.get('ADMIN_PASSWORD')

if not email or not password:
    print('ADMIN_EMAIL or ADMIN_PASSWORD missing')
else:
    user, created = User.objects.get_or_create(
        email=email,
        defaults={'username': email, 'first_name': 'Admin'}
    )
    user.username = email
    user.is_staff = True
    user.is_superuser = True
    user.set_password(password)
    user.save()
    print('Admin ready:', email)
