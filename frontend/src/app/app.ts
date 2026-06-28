import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard';
import { ApiService } from './api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DashboardComponent],
  template: `
    <div class="app-container">
      <div *ngIf="!isAuthenticated" class="login-container">
        <div class="login-box">
          <div class="login-header">
            <h2>Expense Portal</h2>
            <p>Enterprise Workflow Automation</p>
          </div>
          <div class="login-options">
            <button class="btn btn-employee" (click)="login('employee')">Login as Employee</button>
            <button class="btn btn-manager" (click)="login('manager')">Login as Manager</button>
            <button class="btn btn-finance" (click)="login('finance')">Login as Finance</button>
          </div>
        </div>
      </div>

      <app-dashboard *ngIf="isAuthenticated"></app-dashboard>
    </div>
  `,
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  isAuthenticated = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
    });
  }

  login(role: string) {
    this.api.login(role).subscribe();
  }
}
