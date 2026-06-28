from rest_framework import serializers
from .models import User, ExpenseRequest, AuditLog

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

class AuditLogSerializer(serializers.ModelSerializer):
    actor_username = serializers.CharField(source='actor.username', read_only=True)
    class Meta:
        model = AuditLog
        fields = '__all__'

class ExpenseRequestSerializer(serializers.ModelSerializer):
    submitter_username = serializers.CharField(source='submitter.username', read_only=True)
    manager_username = serializers.CharField(source='manager.username', read_only=True)
    audit_logs = AuditLogSerializer(many=True, read_only=True)

    class Meta:
        model = ExpenseRequest
        fields = '__all__'
        read_only_fields = ['status', 'submitter', 'created_at', 'updated_at', 'audit_logs']
