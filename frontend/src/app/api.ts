import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8000/api';
  private usersUrl = `${this.baseUrl}/users/`;
  private expensesUrl = `${this.baseUrl}/expenses/`;
  
  public currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) { }

  // Simulate login by fetching users and setting current user by username
  login(username: string): Observable<any> {
    return new Observable(observer => {
      this.http.get<any[]>(this.usersUrl).subscribe(users => {
        const user = users.find(u => u.username === username);
        if (user) {
          this.currentUserSubject.next(user);
          observer.next(user);
          observer.complete();
        } else {
          observer.error('User not found');
        }
      });
    });
  }

  logout() {
    this.currentUserSubject.next(null);
  }

  getExpenses(): Observable<any[]> {
    // In a real app we'd pass auth tokens. Here we mock it by passing a custom header if needed,
    // but our Django setup currently uses session auth. For simplicity in this demo,
    // we'll disable Django REST framework's permission classes or handle basic auth.
    // Wait, the API requires Authentication. I'll pass basic auth for the demo.
    const user = this.currentUserSubject.value;
    if (!user) return new Observable();
    
    // Using basic auth with default passwords set in seed.py
    const password = user.username === 'employee' ? 'emppass' : 
                     user.username === 'manager' ? 'mgrpass' : 'finpass';
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(`${user.username}:${password}`)
    });
    
    return this.http.get<any[]>(this.expensesUrl, { headers });
  }

  createExpense(expense: any): Observable<any> {
    const user = this.currentUserSubject.value;
    const password = user.username === 'employee' ? 'emppass' : 
                     user.username === 'manager' ? 'mgrpass' : 'finpass';
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(`${user.username}:${password}`)
    });
    return this.http.post<any>(this.expensesUrl, expense, { headers });
  }

  approveExpense(id: number): Observable<any> {
    const user = this.currentUserSubject.value;
    const password = user.username === 'employee' ? 'emppass' : 
                     user.username === 'manager' ? 'mgrpass' : 'finpass';
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(`${user.username}:${password}`)
    });
    return this.http.post<any>(`${this.expensesUrl}${id}/approve/`, {}, { headers });
  }

  rejectExpense(id: number): Observable<any> {
    const user = this.currentUserSubject.value;
    const password = user.username === 'employee' ? 'emppass' : 
                     user.username === 'manager' ? 'mgrpass' : 'finpass';
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(`${user.username}:${password}`)
    });
    return this.http.post<any>(`${this.expensesUrl}${id}/reject/`, {}, { headers });
  }
}
