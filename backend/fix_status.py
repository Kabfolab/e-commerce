import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import connection

with connection.cursor() as cursor:
    cursor.execute("""
        ALTER TABLE orders_order
        ADD COLUMN IF NOT EXISTS status varchar(50) DEFAULT 'pending' NOT NULL;
    """)
    print("STATUS COLUMN FIXED - OK")
