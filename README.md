# ExpenseWise – Personal Finance Management System

ExpenseWise is a full-stack personal finance management application that helps users track their income and expenses, manage monthly budgets, monitor savings, and understand their spending habits through interactive dashboards and analytics.
A full-stack personal finance management application built with React, Flask, and SQLite. Track expenses, income, budgets, and financial analytics.
## Features

### Authentication
- User registration and login
- Secure session-based authentication
- Forgot password functionality
- Password reset through email
- User-specific financial data

### Expense Management
- Add, view, edit, and delete expenses
- Categorize expenses
- Search, filter, and sort transactions
- View monthly expense summaries

### Income Management
- Add, view, edit, and delete income records
- Categorize income sources
- Track monthly income

### Budget Management
- Create monthly budgets
- Set overall and category-wise budgets
- Monitor spending against budgets
- View remaining budget amounts

### Dashboard and Analytics
- Monthly income, expenses, and balance summaries
- Interactive income and expense charts
- Recent transactions
- Spending breakdowns
- Savings insights and analytics

### Additional Features
- Help and Support section
- Account management
- Application preferences and settings
- Notifications

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Recharts
- Lucide React

**Backend**
- Python
- Flask
- SQLite
- Flask-CORS

**Testing**
- Pytest
- Vitest
- React Testing Library

**Tools**
- Git and GitHub
- Postman
- VS Code

## Project Structure

```text
ExpenseWise/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── test_app.py
│   ├── test_password_reset.py
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Lavanyadanda/ExpenseWise.git
cd ExpenseWise
```

### 2. Set up the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The backend runs at:

`http://127.0.0.1:5002`

### 3. Set up the frontend

Open another terminal:

```bash
cd ExpenseWise/frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Running Tests

### Backend Tests

From the backend directory, activate the virtual environment and run:

```bash
pytest -v
```

### Frontend Tests

From the frontend directory, run:

```bash
npm test -- --run
```

## Future Improvements

- Cloud deployment
- Persistent production database
- Additional financial reports
- Enhanced user experience
- More advanced financial insights

## Author

**Lavanya Danda**

- GitHub: [Lavanyadanda](https://github.com/Lavanyadanda)
- LinkedIn: [Lavanya Danda](https://www.linkedin.com/in/lavanya-danda-27b57129a/)

---

*ExpenseWise – Track your money. Understand your spending. Manage your future.*


## 📸 Project Screenshots

### Dashboard
![ExpenseWise Dashboard](screenshots/dashboard.png)

### Transactions
![ExpenseWise Transactions](screenshots/Transactions.png)

### Income
![ExpenseWise Income](screenshots/analytics-1.png)

### Budgets
![ExpenseWise Budgets](screenshots/budgets.png)

### Analytics
![ExpenseWise Analytics](screenshots/analytics-2.png)

### Settings
![ExpenseWise Settings](screenshots/settings.png)
