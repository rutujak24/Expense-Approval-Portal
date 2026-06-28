import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form (ngSubmit)="submit()" class="expense-form">
      <div class="form-group">
        <label>Title</label>
        <input type="text" [(ngModel)]="expense.title" name="title" required placeholder="e.g. Client Dinner">
      </div>
      
      <div class="form-group">
        <label>Amount ($)</label>
        <input type="number" [(ngModel)]="expense.amount" name="amount" required min="0" step="0.01">
      </div>

      <div class="form-group">
        <label>Description</label>
        <textarea [(ngModel)]="expense.description" name="description" rows="3"></textarea>
      </div>

      <button type="submit" class="btn btn-primary" [disabled]="!expense.title || !expense.amount">Submit Request</button>
    </form>
  `,
  styleUrls: ['./expense-form.css']
})
export class ExpenseFormComponent {
  @Output() expenseCreated = new EventEmitter<void>();
  
  expense = {
    title: '',
    amount: null,
    description: ''
  };

  constructor(private api: ApiService) {}

  submit() {
    this.api.createExpense(this.expense).subscribe(() => {
      this.expense = { title: '', amount: null, description: '' };
      this.expenseCreated.emit();
    });
  }
}
