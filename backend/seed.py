import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from portal.models import User

# Create Admin
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'adminpass', role='ADMIN')
    print("Created Admin user")

# Create Employee
if not User.objects.filter(username='employee').exists():
    User.objects.create_user('employee', 'employee@example.com', 'emppass', role='EMPLOYEE')
    print("Created Employee user")

# Create Manager
if not User.objects.filter(username='manager').exists():
    User.objects.create_user('manager', 'manager@example.com', 'mgrpass', role='MANAGER')
    print("Created Manager user")

# Create Finance
if not User.objects.filter(username='finance').exists():
    User.objects.create_user('finance', 'finance@example.com', 'finpass', role='FINANCE')
    print("Created Finance user")

print("Database seeded successfully.")
