
import os
import math
import sqlite3
import secrets
import hashlib
import smtplib

from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from flask import Flask, request, session

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from flask_cors import CORS
# app = Flask(__name__)
from dotenv import load_dotenv

load_dotenv()
# CORS(app)
app = Flask(__name__)
# Limit incoming request size to 1 MB
app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024

app.config["SECRET_KEY"] = os.environ.get(
    "FLASK_SECRET_KEY",
    "expensewise-development-secret-change-before-deployment"
)
# Expire login sessions after 30 minutes of inactivity
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(minutes=30)



app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
# app.config["SESSION_COOKIE_SECURE"] = False
app.config["SESSION_COOKIE_SECURE"] = (
    os.environ.get("FLASK_COOKIE_SECURE", "false").lower() == "true"
)


app.config["SESSION_COOKIE_NAME"] = "expensewise_session"

CORS(
    app,
    resources={
        r"/*": {
            "origins": ["http://localhost:5173"]
        }
    },
    supports_credentials=True,
    allow_headers=["Content-Type"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
)
@app.after_request
def add_security_headers(response):
    """Add basic security headers to every response."""

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-XSS-Protection"] = "0"

    return response




@app.errorhandler(404)
def not_found(error):
    return {
        "error": "The requested resource was not found"
    }, 404


@app.errorhandler(500)
def internal_server_error(error):
    app.logger.exception("Unexpected server error")
    return {
        "error": "An unexpected server error occurred"
    }, 500
@app.errorhandler(413)
def request_too_large(error):
    return {
        "error": "Request is too large. Maximum allowed size is 1 MB."
    }, 413
DB = "expenses.db"



def run(sql, values=()):
    """Execute SQL safely and return rows, new ID and changed count."""

    con = sqlite3.connect(DB)

    try:
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA foreign_keys = ON")

        with con:
            cur = con.execute(sql, values)

            result = (
                [dict(row) for row in cur.fetchall()],
                cur.lastrowid,
                cur.rowcount
            )

        return result

    finally:
        con.close()



# Enable foreign-key constraints for this connection
    con.execute("PRAGMA foreign_keys = ON")

    con.row_factory = sqlite3.Row
    with con:
        cur = con.execute(sql, values)
        result = (
            [dict(row) for row in cur.fetchall()],
            cur.lastrowid,
            cur.rowcount
        )

    con.close()
    return result


def init_db():
    """Create expense and income tables."""

    # Existing expenses table
    run("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL ,
            category TEXT ,
            date TEXT
        )
    """)


    # Check existing expense columns
    columns, _, _ = run("PRAGMA table_info(expenses)")
    column_names = [column["name"] for column in columns]

    # Add expense_name if it doesn't exist
    if "expense_name" not in column_names:
        run("ALTER TABLE expenses ADD COLUMN expense_name TEXT")

        run("""
            UPDATE expenses
            SET expense_name = category
            WHERE expense_name IS NULL
        """)

    # New income table
    run("""
        CREATE TABLE IF NOT EXISTS income (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            income_name TEXT NOT NULL,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL
        )
    """)

    # New budgets table
    # New budgets table with user-specific uniqueness
    run("""
    CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        month TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        user_id INTEGER NOT NULL REFERENCES users(id),
        UNIQUE(user_id, month, category)
    )
""")


    # Support messages table
    run("""
        CREATE TABLE IF NOT EXISTS support_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

        # Users table for authentication
    run("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
        # Password reset tokens
    run("""
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token_hash TEXT NOT NULL UNIQUE,
            expires_at TEXT NOT NULL,
            used_at TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
                ON DELETE CASCADE
        )
    """)
# Initialize database
init_db()


def validate_date(date):
    """Check whether a date is valid and follows YYYY-MM-DD."""
    try:
        return (
            datetime.strptime(date, "%Y-%m-%d").strftime("%Y-%m-%d")
            == date
        )
    except (TypeError, ValueError):
        return False

# def read_budget_input():
    """Validate budget details received from the frontend."""
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None, "Send the data as JSON"

    month = data.get("month")
    category = data.get("category")
    amount = data.get("amount")

    # Validate month
    try:
        datetime.strptime(month, "%Y-%m")
    except (TypeError, ValueError):
        return None, "Month must be in YYYY-MM format"

    # Validate category
    if not isinstance(category, str) or not category.strip():
        return None, "Category is required"

    # Validate amount
    if (
        type(amount) not in (int, float)
        or not math.isfinite(amount)
        or amount <= 0
    ):
        return None, "Budget amount must be a number above 0"

    return {
        "month": month,
        "category": category.strip(),
        "amount": amount
    }, None

def read_budget_input():
    """Validate budget details received from the frontend."""

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None, "Send the data as JSON"

    month = data.get("month")
    category = data.get("category")
    amount = data.get("amount")

    if not isinstance(month, str):
        return None, "Month must be in YYYY-MM format"

    try:
        parsed_month = datetime.strptime(month, "%Y-%m")
        if parsed_month.strftime("%Y-%m") != month:
            return None, "Month must be in YYYY-MM format"
    except ValueError:
        return None, "Month must be in YYYY-MM format"

    if not isinstance(category, str) or not category.strip():
        return None, "Category is required"

    if len(category.strip()) > 50:
        return None, "Category cannot exceed 50 characters"

    if (
        type(amount) not in (int, float)
        or not math.isfinite(amount)
        or amount <= 0
    ):
        return None, "Budget amount must be a number above 0"

    return {
        "month": month,
        "category": category.strip(),
        "amount": amount
    }, None

def read_input():
    """Validate expense details received from the frontend."""

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None, "Send the data as JSON"

    amount = data.get("amount")
    category = data.get("category")
    date = data.get("date")
    expense_name = data.get("expense_name", category)

    if (
        type(amount) not in (int, float)
        or not math.isfinite(amount)
        or amount <= 0
    ):
        return None, "Amount must be a number above 0"

    if not isinstance(category, str) or not category.strip():
        return None, "Category is required"

    if len(category.strip()) > 50:
        return None, "Category cannot exceed 50 characters"

    if not isinstance(expense_name, str) or not expense_name.strip():
        return None, "Expense name is required"

    if len(expense_name.strip()) > 100:
        return None, "Expense name cannot exceed 100 characters"

    if not validate_date(date):
        return None, "Date must be a real date like 2026-12-24"

    return {
        "expense_name": expense_name.strip(),
        "amount": amount,
        "category": category.strip(),
        "date": date
    }, None


def read_income_input():
    """Validate income details received from the frontend."""

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None, "Send the data as JSON"

    amount = data.get("amount")
    category = data.get("category")
    date = data.get("date")
    income_name = data.get("income_name")

    if (
        type(amount) not in (int, float)
        or not math.isfinite(amount)
        or amount <= 0
    ):
        return None, "Amount must be a number above 0"

    if not isinstance(category, str) or not category.strip():
        return None, "Category is required"

    if len(category.strip()) > 50:
        return None, "Category cannot exceed 50 characters"

    if not isinstance(income_name, str) or not income_name.strip():
        return None, "Income name is required"

    if len(income_name.strip()) > 100:
        return None, "Income name cannot exceed 100 characters"

    if not validate_date(date):
        return None, "Date must be a real date like 2026-12-24"

    return {
        "income_name": income_name.strip(),
        "amount": amount,
        "category": category.strip(),
        "date": date
    }, None


def read_support_input():
    """Validate support message details."""

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None, "Send the data as JSON"

    name = data.get("name")
    email = data.get("email")
    subject = data.get("subject")
    message = data.get("message")

    fields = {
        "Name": (name, 100),
        "Email": (email, 254),
        "Subject": (subject, 150),
        "Message": (message, 2000)
    }

    for field, (value, max_length) in fields.items():
        if not isinstance(value, str) or not value.strip():
            return None, f"{field} is required"

        if len(value.strip()) > max_length:
            return None, f"{field} cannot exceed {max_length} characters"

    email = email.strip()

    if "@" not in email or "." not in email.split("@")[-1]:
        return None, "Enter a valid email address"

    return {
        "name": name.strip(),
        "email": email,
        "subject": subject.strip(),
        "message": message.strip()
    }, None

# Home page
@app.get("/")
def home():
    return app.send_static_file("index.html")


# ==========================================
# EXPENSE APIs
# ==========================================

# Read all expenses or filter by category

# Get the currently logged-in user's ID





# ==========================================
# EXPENSE APIs - USER-WISE DATA PROTECTION
# ==========================================

# Get all expenses of the logged-in user
@app.get("/expenses")
def list_expenses():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    category = request.args.get("category")

    if category:
        rows, _, _ = run(
            """
            SELECT * FROM expenses
            WHERE category = ? AND user_id = ?
            ORDER BY id DESC
            """,
            (category, user_id)
        )
    else:
        rows, _, _ = run(
            """
            SELECT * FROM expenses
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (user_id,)
        )

    return rows


# Get monthly expense total for logged-in user
@app.get("/expenses/total")
def monthly_total():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    month = request.args.get("month")

    if not month:
        return {"error": "Give a month like 2026-12"}, 400

    rows, _, _ = run(
        """
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM expenses
        WHERE substr(date, 1, 7) = ?
        AND user_id = ?
        """,
        (month, user_id)
    )

    return {
        "month": month,
        "total": rows[0]["total"]
    }


# Read one expense belonging to logged-in user
@app.get("/expenses/<int:expense_id>")
def get_expense(expense_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    rows, _, _ = run(
        """
        SELECT * FROM expenses
        WHERE id = ? AND user_id = ?
        """,
        (expense_id, user_id)
    )

    if not rows:
        return {"error": "Expense not found"}, 404

    return rows[0]


# Create expense for logged-in user
@app.post("/expenses")
def add_expense():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    expense, error = read_input()

    if error:
        return {"error": error}, 400

    _, new_id, _ = run(
        """
        INSERT INTO expenses
        (expense_name, amount, category, date, user_id)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            expense["expense_name"],
            expense["amount"],
            expense["category"],
            expense["date"],
            user_id
        )
    )

    expense["id"] = new_id

    return expense, 201


# Update only the logged-in user's expense
@app.put("/expenses/<int:expense_id>")
def update_expense(expense_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    expense, error = read_input()

    if error:
        return {"error": error}, 400

    _, _, changed = run(
        """
        UPDATE expenses
        SET expense_name = ?,
            amount = ?,
            category = ?,
            date = ?
        WHERE id = ? AND user_id = ?
        """,
        (
            expense["expense_name"],
            expense["amount"],
            expense["category"],
            expense["date"],
            expense_id,
            user_id
        )
    )

    if not changed:
        return {"error": "Expense not found"}, 404

    expense["id"] = expense_id

    return expense


# Delete only the logged-in user's expense
@app.delete("/expenses/<int:expense_id>")
def delete_expense(expense_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    _, _, changed = run(
        """
        DELETE FROM expenses
        WHERE id = ? AND user_id = ?
        """,
        (expense_id, user_id)
    )

    if not changed:
        return {"error": "Expense not found"}, 404

    return "", 204


# ==========================================
# INCOME APIs
# ==========================================




# =========================
# INCOME APIs
# =========================

# Read income records belonging only to the logged-in user
@app.get("/income")
def list_income():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    rows, _, _ = run(
        """
        SELECT *
        FROM income
        WHERE user_id = ?
        ORDER BY date DESC, id DESC
        """,
        (user_id,)
    )

    return rows


# Create income for the logged-in user
@app.post("/income")
def add_income():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    income, error = read_income_input()

    if error:
        return {"error": error}, 400

    _, new_id, _ = run(
        """
        INSERT INTO income
        (income_name, amount, category, date, user_id)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            income["income_name"],
            income["amount"],
            income["category"],
            income["date"],
            user_id
        )
    )

    income["id"] = new_id

    return income, 201


# Update only income belonging to the logged-in user
@app.put("/income/<int:income_id>")
def update_income(income_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    income, error = read_income_input()

    if error:
        return {"error": error}, 400

    _, _, changed = run(
        """
        UPDATE income
        SET income_name = ?, amount = ?, category = ?, date = ?
        WHERE id = ? AND user_id = ?
        """,
        (
            income["income_name"],
            income["amount"],
            income["category"],
            income["date"],
            income_id,
            user_id
        )
    )

    if not changed:
        return {"error": "Income not found"}, 404

    income["id"] = income_id

    return income


# Delete only income belonging to the logged-in user
@app.delete("/income/<int:income_id>")
def delete_income(income_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    _, _, changed = run(
        """
        DELETE FROM income
        WHERE id = ? AND user_id = ?
        """,
        (income_id, user_id)
    )

    if not changed:
        return {"error": "Income not found"}, 404

    return "", 204




# BUDGET APIs

# =========================
# BUDGET APIs
# =========================

# Read budgets belonging only to the logged-in user
@app.get("/budgets")
def list_budgets():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    month = request.args.get("month")

    if not month:
        return {"error": "Give a month like 2026-12"}, 400

    try:
        datetime.strptime(month, "%Y-%m")
    except ValueError:
        return {"error": "Month must be in YYYY-MM format"}, 400

    rows, _, _ = run(
        """
        SELECT
            b.id,
            b.month,
            b.category,
            b.amount AS budget,
            COALESCE(SUM(e.amount), 0) AS spent
        FROM budgets b

        LEFT JOIN expenses e
            ON e.user_id = b.user_id
            AND substr(e.date, 1, 7) = b.month
            AND (
                b.category = 'Overall'
                OR e.category = b.category COLLATE NOCASE
            )

        WHERE b.month = ?
          AND b.user_id = ?

        GROUP BY b.id
        ORDER BY b.category
        """,
        (month, user_id)
    )

    for budget in rows:
        budget["remaining"] = budget["budget"] - budget["spent"]

        budget["percentage"] = (
            round((budget["spent"] / budget["budget"]) * 100, 2)
            if budget["budget"] > 0 else 0
        )

    return rows


# Create or update a budget for the logged-in user
@app.post("/budgets")
def add_or_update_budget():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    budget, error = read_budget_input()

    if error:
        return {"error": error}, 400

    run(
        """
        INSERT INTO budgets
            (month, category, amount, user_id)
        VALUES (?, ?, ?, ?)

        ON CONFLICT(user_id, month, category)
        DO UPDATE SET amount = excluded.amount
        """,
        (
            budget["month"],
            budget["category"],
            budget["amount"],
            user_id
        )
    )

    return {
        "message": "Budget saved successfully",
        **budget
    }, 201


# Delete only budgets belonging to the logged-in user
@app.delete("/budgets/<int:budget_id>")
def delete_budget(budget_id):

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    _, _, changed = run(
        """
        DELETE FROM budgets
        WHERE id = ? AND user_id = ?
        """,
        (budget_id, user_id)
    )

    if not changed:
        return {"error": "Budget not found"}, 404

    return "", 204

# ==========================================
# USER AUTHENTICATION APIs
# ==========================================

@app.post("/auth/register")
def register_user():

    data = request.get_json(silent=True)

    # Check whether JSON data was received
    if not isinstance(data, dict):
        return {"error": "Send the data as JSON"}, 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    # Validate name
    if not isinstance(name, str) or not name.strip():
        return {"error": "Name is required"}, 400
    name = name.strip()

    if len(name) > 100:
        return {"error": "Name cannot exceed 100 characters"}, 400
    # Validate email
    if not isinstance(email, str) or not email.strip():
        return {"error": "Email is required"}, 400

    email = email.strip().lower()

    if "@" not in email or "." not in email.split("@")[-1]:
        return {"error": "Enter a valid email address"}, 400

    # Validate password
    if not isinstance(password, str) or len(password.strip()) < 8:
        return {
            "error": "Password must contain at least 8 characters"
        }, 400
    if len(password) > 128:
        return {"error": "Password cannot exceed 128 characters"}, 400
    # Check whether email already exists
    existing_user, _, _ = run(
        "SELECT id FROM users WHERE email = ?",
        (email,)
    )

    if existing_user:
        return {"error": "Email is already registered"}, 409

    # Securely hash the password
    password_hash = generate_password_hash(password)

    created_at = datetime.now().isoformat(timespec="seconds")

    try:
        _, new_id, _ = run(
            """
            INSERT INTO users
            (name, email, password_hash, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                name.strip(),
                email,
                password_hash,
                created_at
            )
        )

    except sqlite3.IntegrityError:
        return {"error": "Email is already registered"}, 409

    return {
        "message": "Account created successfully",
        "user": {
            "id": new_id,
            "name": name.strip(),
            "email": email,
            "created_at": created_at
        }
    }, 201




# Get the currently logged-in user's ID
def get_logged_in_user_id():
    user_id = session.get("user_id")

    if not user_id:
        return None

    return user_id



# LOGIN API
@app.post("/auth/login")
def login_user():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return {"error": "Send the data as JSON"}, 400

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not email.strip():
        return {"error": "Email is required"}, 400

    # if not isinstance(password, str) or not password:
    #     return {"error": "Password is required"}, 400
    if not isinstance(password, str) or not password:
        return {"error": "Password is required"}, 400

    if len(password) > 128:
        return {"error": "Password cannot exceed 128 characters"}, 400
    email = email.strip().lower()

    # Find user by email
    rows, _, _ = run(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    )

    if not rows:
        return {"error": "Invalid email or password"}, 401

    user = rows[0]

    # Verify password
    if not check_password_hash(user["password_hash"], password):
        return {"error": "Invalid email or password"}, 401

    # Create login session
    # session.clear()
    # session["user_id"] = user["id"]
    session.clear()
    session.permanent = True
    session["user_id"] = user["id"]

    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }, 200


# LOGOUT API
@app.post("/auth/logout")
def logout_user():

    session.clear()
    session.modified = True
    return {
        "message": "Logged out successfully"
    }, 200






@app.get("/auth/me")
def current_user():
    user_id = session.get("user_id")

    if not user_id:
        return {"error": "Not logged in"}, 401

    rows, _, _ = run(
        "SELECT id, name, email FROM users WHERE id = ?",
        (user_id,)
    )

    if not rows:
        session.clear()
        session.modified = True
        return {"error": "User not found"}, 401

    return {"user": rows[0]}, 200



def send_password_reset_email(email, reset_link):
    """
    Send a password reset email using Gmail SMTP over SSL.
    """

    import certifi
    import ssl

    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.environ.get("SMTP_PORT", "465"))
    smtp_user = os.environ.get("SMTP_USER")
    smtp_password = os.environ.get("SMTP_PASSWORD")
    sender = os.environ.get("SMTP_FROM")

    # Local development mode
    if os.environ.get("PASSWORD_RESET_DEBUG", "false").lower() == "true":
        app.logger.warning("PASSWORD RESET LINK: %s", reset_link)
        return

    if not all([smtp_host, smtp_user, smtp_password, sender]):
        raise RuntimeError("Email service is not configured")

    message = EmailMessage()
    message["Subject"] = "ExpenseWise - Password Reset"
    message["From"] = sender
    message["To"] = email

    message.set_content(
        f"""
Hello,

We received a request to reset your ExpenseWise password.

Use the following link to reset your password:

{reset_link}

This link expires in 15 minutes and can only be used once.

If you did not request this, please ignore this email.

Regards,
ExpenseWise Team
"""
    )

    context = ssl.create_default_context(cafile=certifi.where())

    with smtplib.SMTP_SSL(
        smtp_host,
        smtp_port,
        context=context,
        timeout=30
    ) as server:

        server.login(smtp_user, smtp_password)
        server.send_message(message)

    app.logger.info("Password reset email sent successfully to %s", email)

@app.post("/auth/forgot-password")
def forgot_password():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return {"error": "Invalid request"}, 400

    email = data.get("email")

    if not isinstance(email, str) or not email.strip():
        return {"error": "Email is required"}, 400

    email = email.strip().lower()

    # Same response whether the account exists or not.
    generic_response = {
        "message": (
            "If an account exists with this email, "
            "password reset instructions will be sent."
        )
    }

    users, _, _ = run(
        "SELECT id, email FROM users WHERE email = ?",
        (email,)
    )

    if not users:
        return generic_response, 200

    user = users[0]

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    now = datetime.now(timezone.utc)
    expires_at = (now + timedelta(minutes=15)).isoformat()
    created_at = now.isoformat()

    # Invalidate previous reset tokens for this user.
    run(
        """
        UPDATE password_reset_tokens
        SET used_at = ?
        WHERE user_id = ? AND used_at IS NULL
        """,
        (created_at, user["id"])
    )

    run(
        """
        INSERT INTO password_reset_tokens
        (user_id, token_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (user["id"], token_hash, expires_at, created_at)
    )

    frontend_url = os.environ.get(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).rstrip("/")

    reset_link = (
        f"{frontend_url}/reset-password?token={token}"
    )

    try:
        send_password_reset_email(email, reset_link)
    except Exception:
        app.logger.exception("Unable to send password reset email")

    return generic_response, 200


@app.post("/auth/reset-password")
def reset_password():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return {"error": "Invalid request"}, 400

    token = data.get("token")
    new_password = data.get("new_password")

    if not isinstance(token, str) or not token.strip():
        return {"error": "Reset token is required"}, 400

    if not isinstance(new_password, str):
        return {"error": "Password is required"}, 400

    if len(new_password) < 8:
        return {
            "error": "Password must contain at least 8 characters"
        }, 400

    if len(new_password) > 128:
        return {
            "error": "Password cannot exceed 128 characters"
        }, 400

    token_hash = hashlib.sha256(token.encode()).hexdigest()
    now = datetime.now(timezone.utc).isoformat()

    password_hash = generate_password_hash(new_password)

    # Use one transaction so the token cannot be reused
    # between validation and password update.
    con = sqlite3.connect(DB)

    try:
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA foreign_keys = ON")

        with con:
            reset_record = con.execute(
                """
                SELECT user_id
                FROM password_reset_tokens
                WHERE token_hash = ?
                  AND used_at IS NULL
                  AND expires_at > ?
                """,
                (token_hash, now)
            ).fetchone()

            if reset_record is None:
                return {
                    "error": "Invalid or expired reset link"
                }, 400

            user_id = reset_record["user_id"]

            con.execute(
                """
                UPDATE users
                SET password_hash = ?
                WHERE id = ?
                """,
                (password_hash, user_id)
            )

            con.execute(
                """
                UPDATE password_reset_tokens
                SET used_at = ?
                WHERE user_id = ?
                  AND used_at IS NULL
                """,
                (now, user_id)
            )

        # Clear the current browser session.
        session.clear()

        return {
            "message": (
                "Password reset successful. Please login "
                "with your new password."
            )
        }, 200

    finally:
        con.close()

# ==========================================
# HELP & SUPPORT APIs
# ==========================================

    # Submit support message (logged-in users only)
@app.post("/support")
def submit_support_message():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    support, error = read_support_input()

    if error:
        return {"error": error}, 400

    created_at = datetime.now().isoformat(timespec="seconds")

    _, new_id, _ = run(
        """
        INSERT INTO support_messages
        (name, email, subject, message, created_at, user_id)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            support["name"],
            support["email"],
            support["subject"],
            support["message"],
            created_at,
            user_id
        )
    )

    return {
        "message": "Support message submitted successfully",
        "id": new_id,
        **support,
        "created_at": created_at
    }, 201


# List only the logged-in user's support messages
@app.get("/support")
def list_support_messages():

    user_id = get_logged_in_user_id()

    if not user_id:
        return {"error": "Please login first"}, 401

    rows, _, _ = run(
        """
        SELECT * FROM support_messages
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (user_id,)
    )

    return rows

# BACKEND HEALTH CHECK
@app.get("/health")
def health_check():
    try:
        run("SELECT 1")

        return {
            "status": "healthy",
            "database": "connected",
            "application": "ExpenseWise"
        }, 200

    except sqlite3.Error:
        app.logger.exception("Database health check failed")

        return {
            "status": "unhealthy",
            "database": "unavailable"
        }, 503


if __name__ == "__main__":
    app.run(port=5002)
