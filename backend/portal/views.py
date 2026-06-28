from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import ExpenseRequest, AuditLog, User
from .serializers import ExpenseRequestSerializer, UserSerializer
import datetime

class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

class ExpenseRequestViewSet(viewsets.ModelViewSet):
    queryset = ExpenseRequest.objects.all()
    serializer_class = ExpenseRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'EMPLOYEE':
            return ExpenseRequest.objects.filter(submitter=user)
        elif user.role == 'MANAGER':
            return ExpenseRequest.objects.filter(status='PENDING_MANAGER') | ExpenseRequest.objects.filter(submitter=user)
        elif user.role == 'FINANCE':
            return ExpenseRequest.objects.filter(status='PENDING_FINANCE') | ExpenseRequest.objects.filter(submitter=user)
        return ExpenseRequest.objects.all()

    def perform_create(self, serializer):
        expense = serializer.save(submitter=self.request.user)
        AuditLog.objects.create(
            expense=expense,
            actor=self.request.user,
            old_status=None,
            new_status='PENDING_MANAGER',
            notes="Expense submitted"
        )
        print(f"[EMAIL SIMULATION] To: Manager. Subject: New Expense #{expense.id} needs approval.")

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        expense = self.get_object()
        user = request.user
        
        old_status = expense.status
        new_status = None
        
        if old_status == 'PENDING_MANAGER' and user.role == 'MANAGER':
            new_status = 'PENDING_FINANCE'
            expense.manager = user
            print(f"[EMAIL SIMULATION] To: Finance. Subject: Expense #{expense.id} approved by Manager, needs Finance approval.")
        elif old_status == 'PENDING_FINANCE' and user.role == 'FINANCE':
            new_status = 'COMPLETED'
            print(f"[EMAIL SIMULATION] To: Employee. Subject: Expense #{expense.id} has been fully approved and completed.")
        else:
            return Response({"error": "Cannot approve this request."}, status=status.HTTP_400_BAD_REQUEST)
        
        expense.status = new_status
        expense.save()
        
        AuditLog.objects.create(
            expense=expense,
            actor=user,
            old_status=old_status,
            new_status=new_status,
            notes=request.data.get('notes', '')
        )
        
        return Response(self.get_serializer(expense).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        expense = self.get_object()
        user = request.user
        
        if user.role not in ['MANAGER', 'FINANCE']:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)
            
        old_status = expense.status
        new_status = 'REJECTED'
        
        expense.status = new_status
        expense.save()
        
        AuditLog.objects.create(
            expense=expense,
            actor=user,
            old_status=old_status,
            new_status=new_status,
            notes=request.data.get('notes', 'Rejected without notes')
        )
        print(f"[EMAIL SIMULATION] To: Employee. Subject: Expense #{expense.id} has been rejected.")
        
        return Response(self.get_serializer(expense).data)
