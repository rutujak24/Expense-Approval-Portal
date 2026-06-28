from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = [
        ('EMPLOYEE', 'Employee'),
        ('MANAGER', 'Manager'),
        ('FINANCE', 'Finance'),
        ('ADMIN', 'Admin'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='EMPLOYEE')

class ExpenseRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING_MANAGER', 'Pending Manager Approval'),
        ('PENDING_FINANCE', 'Pending Finance Approval'),
        ('COMPLETED', 'Completed'),
        ('REJECTED', 'Rejected'),
    ]
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='PENDING_MANAGER')
    submitter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='submitted_expenses')
    manager = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='managed_expenses')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.status}"

class AuditLog(models.Model):
    expense = models.ForeignKey(ExpenseRequest, on_delete=models.CASCADE, related_name='audit_logs')
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    old_status = models.CharField(max_length=50, blank=True, null=True)
    new_status = models.CharField(max_length=50)
    timestamp = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Expense {self.expense.id} changed to {self.new_status} by {self.actor.username if self.actor else 'System'}"
