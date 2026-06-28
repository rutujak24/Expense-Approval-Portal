import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api';
import { ExpenseFormComponent } from '../expense-form/expense-form';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ExpenseFormComponent],
  template: `
    <div class="dashboard-container" *ngIf="user">
      <header class="dashboard-header">
        <h1>Welcome, {{ user.username | titlecase }}</h1>
        <span class="role-badge">{{ user.role }}</span>
        <button class="logout-btn" (click)="logout()">Logout</button>
      </header>

      <div class="stats-cards">
        <div class="card stat-card">
          <h3>Total Expenses</h3>
          <p class="stat">{{ expenses.length }}</p>
        </div>
        <div class="card stat-card">
          <h3>Pending Action</h3>
          <p class="stat">{{ getPendingCount() }}</p>
        </div>
      </div>

      <div class="content-grid">
        <div class="card" *ngIf="user.role === 'EMPLOYEE'">
          <h2>New Request</h2>
          <app-expense-form (expenseCreated)="loadExpenses()"></app-expense-form>
        </div>

        <div class="card expenses-list">
          <h2>{{ user.role === 'EMPLOYEE' ? 'My Requests' : 'Requests Needs Action' }}</h2>
          
          <div *ngIf="expenses.length === 0" class="empty-state">
            No expenses found.
          </div>

          <div class="expense-item" *ngFor="let exp of expenses">
            <div class="expense-details">
              <h4>{{ exp.title }}</h4>
              <p>{{ exp.description }}</p>
              <div class="meta">
                <span class="amount">\${{ exp.amount }}</span>
                <span class="status" [ngClass]="exp.status.toLowerCase()">{{ exp.status.replace('_', ' ') }}</span>
                <span class="submitter">By: {{ exp.submitter_username }}</span>
              </div>
            </div>
            <div class="actions" *ngIf="canApprove(exp)">
              <button class="btn btn-primary" (click)="approve(exp.id)">Approve</button>
              <button class="btn btn-danger" (click)="reject(exp.id)">Reject</button>
            </div>
            
            <div class="audit-logs" *ngIf="exp.audit_logs?.length">
              <h5>History</h5>
              <ul>
                <li *ngFor="let log of exp.audit_logs">
                  <small>{{ log.timestamp | date:'short' }} - <b>{{ log.actor_username }}</b> changed to {{ log.new_status }}</small>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  user: any;
  expenses: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.loadExpenses();
      }
    });
  }

  loadExpenses() {
    this.api.getExpenses().subscribe(data => {
      this.expenses = data;
    });
  }

  getPendingCount() {
    return this.expenses.filter(e => this.canApprove(e)).length;
  }

  canApprove(exp: any) {
    if (this.user.role === 'MANAGER' && exp.status === 'PENDING_MANAGER') return true;
    if (this.user.role === 'FINANCE' && exp.status === 'PENDING_FINANCE') return true;
    return false;
  }

  approve(id: number) {
    this.api.approveExpense(id).subscribe(() => this.loadExpenses());
  }

  reject(id: number) {
    this.api.rejectExpense(id).subscribe(() => this.loadExpenses());
  }

  logout() {
    this.api.logout();
  }
}
