GOOD = {
    "expense_name": "Lunch",
    "amount": 120,
    "category": "Food & Dining",
    "date": "2026-12-24",
}


def test_add_and_list(client, registered_user):
    response = client.post("/expenses", json=GOOD)

    assert response.status_code == 201

    expenses = client.get("/expenses")

    assert expenses.status_code == 200
    assert len(expenses.json) == 1


def test_negative_amount_is_rejected(client, registered_user):
    response = client.post(
        "/expenses",
        json={**GOOD, "amount": -5},
    )

    assert response.status_code == 400


def test_bad_date_is_rejected(client, registered_user):
    for date in ["hello", "2026-02-30", "2026-1-5"]:
        response = client.post(
            "/expenses",
            json={**GOOD, "date": date},
        )

        assert response.status_code == 400


def test_monthly_total(client, registered_user):
    client.post("/expenses", json=GOOD)

    client.post(
        "/expenses",
        json={**GOOD, "amount": 150},
    )

    response = client.get("/expenses/total?month=2026-12")

    assert response.status_code == 200
    assert response.json["total"] == 270


def test_delete(client, registered_user):
    created = client.post("/expenses", json=GOOD)

    assert created.status_code == 201

    expense_id = created.json["id"]

    response = client.delete(f"/expenses/{expense_id}")

    assert response.status_code == 204

    response = client.get(f"/expenses/{expense_id}")

    assert response.status_code == 404





# ==========================================
# AUTHENTICATION TESTS
# ==========================================

def test_auth_me(client, registered_user):
    response = client.get("/auth/me")

    assert response.status_code == 200
    assert response.json["user"]["email"] == "testuser@example.com"


def test_logout(client, registered_user):
    response = client.post("/auth/logout")

    assert response.status_code == 200

    response = client.get("/auth/me")

    assert response.status_code == 401


def test_login_wrong_password(client):
    client.post(
        "/auth/register",
        json={
            "name": "Login Test",
            "email": "login@example.com",
            "password": "Password123",
        },
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "login@example.com",
            "password": "WrongPassword123",
        },
    )

    assert response.status_code == 401


def test_expenses_require_login(client):
    response = client.get("/expenses")
    assert response.status_code == 401


# ==========================================
# INCOME TESTS
# ==========================================

def test_add_and_list_income(client, registered_user):
    income = {
        "income_name": "Salary",
        "amount": 50000,
        "category": "Salary",
        "date": "2026-12-01",
    }

    response = client.post("/income", json=income)

    assert response.status_code == 201

    response = client.get("/income")

    assert response.status_code == 200
    assert len(response.json) == 1


def test_update_income(client, registered_user):
    income = {
        "income_name": "Salary",
        "amount": 50000,
        "category": "Salary",
        "date": "2026-12-01",
    }

    client.post("/income", json=income)

    records = client.get("/income").json
    income_id = records[0]["id"]

    updated_income = {
        **income,
        "income_name": "Updated Salary",
        "amount": 55000,
    }

    response = client.put(
        f"/income/{income_id}",
        json=updated_income,
    )

    assert response.status_code == 200


def test_delete_income(client, registered_user):
    income = {
        "income_name": "Freelancing",
        "amount": 5000,
        "category": "Freelancing",
        "date": "2026-12-10",
    }

    client.post("/income", json=income)

    records = client.get("/income").json
    income_id = records[0]["id"]

    response = client.delete(f"/income/{income_id}")

    assert response.status_code == 204
    assert client.get("/income").json == []


# ==========================================
# BUDGET TESTS
# ==========================================

def test_add_and_list_budget(client, registered_user):
    budget = {
        "month": "2026-12",
        "category": "Food & Dining",
        "amount": 5000,
    }

    response = client.post("/budgets", json=budget)

    assert response.status_code == 201

    response = client.get("/budgets?month=2026-12")

    assert response.status_code == 200
    assert len(response.json) == 1


def test_budget_update_or_upsert(client, registered_user):
    budget = {
        "month": "2026-12",
        "category": "Food & Dining",
        "amount": 5000,
    }

    client.post("/budgets", json=budget)

    updated_budget = {
        **budget,
        "amount": 7000,
    }

    response = client.post("/budgets", json=updated_budget)

    assert response.status_code == 201

    budgets = client.get("/budgets?month=2026-12").json

    # Updating the same category should not create a duplicate.
    assert len(budgets) == 1


def test_delete_budget(client, registered_user):
    budget = {
        "month": "2026-12",
        "category": "Food & Dining",
        "amount": 5000,
    }

    client.post("/budgets", json=budget)

    budgets = client.get("/budgets?month=2026-12").json
    budget_id = budgets[0]["id"]

    response = client.delete(f"/budgets/{budget_id}")

    assert response.status_code == 204

    assert client.get("/budgets?month=2026-12").json == []


# ==========================================
# MULTI-USER DATA ISOLATION TESTS
# ==========================================

def test_users_cannot_see_each_others_expenses(
    client,
    registered_user,
    second_client,
):
    expense = {
        "expense_name": "Private Expense",
        "amount": 1000,
        "category": "Shopping",
        "date": "2026-12-24",
    }

    client.post("/expenses", json=expense)

    response = second_client.get("/expenses")

    assert response.status_code == 200
    assert response.json == []


def test_users_cannot_see_each_others_income(
    client,
    registered_user,
    second_client,
):
    income = {
        "income_name": "Private Income",
        "amount": 50000,
        "category": "Salary",
        "date": "2026-12-01",
    }

    client.post("/income", json=income)

    response = second_client.get("/income")

    assert response.status_code == 200
    assert response.json == []


def test_users_cannot_see_each_others_budgets(
    client,
    registered_user,
    second_client,
):
    budget = {
        "month": "2026-12",
        "category": "Food & Dining",
        "amount": 5000,
    }

    client.post("/budgets", json=budget)

    response = second_client.get("/budgets?month=2026-12")

    assert response.status_code == 200
    assert response.json == []
