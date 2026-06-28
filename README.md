# Expense Approval Portal

A full-stack enterprise expense management application designed for streamlined reimbursement requests. Employees can submit expenses, which are then routed through a multi-stage approval workflow involving Managers and Finance teams.

## Architecture

- **Frontend**: Built with Angular 18, featuring role-based dashboards and a responsive, modern UI.
- **Backend**: Built with Django and Django REST Framework (DRF) to handle API requests and business logic.
- **Database**: SQLite (can be easily swapped for SQL Server in production).

## Key Features

1. **Role-Based Access Control (RBAC)**: Users are assigned roles (Employee, Manager, Finance, Admin) which dictate their permissions and dashboard view.
2. **Workflow Orchestration**: Requests follow a strict pipeline: `Employee -> Manager -> Finance -> Completed`.
3. **Audit Logs**: Every status change is recorded with a timestamp, the actor's name, and the state transition for compliance and tracking.
4. **Email Simulation**: The backend simulates email notifications to the next approver in the workflow.

## Running Locally

### Backend
1. Navigate to the `backend` folder.
2. Run migrations: `python manage.py migrate`
3. Seed the database with mock users: `python seed.py`
4. Start the server: `python manage.py runserver`

### Frontend
1. Navigate to the `frontend` folder.
2. Install dependencies: `npm install`
3. Start the dev server: `ng serve`

Access the portal at `http://localhost:4200`. You can log in using the mock roles to test the workflow.
