
import sqlite3

import pytest

import app as tracker


@pytest.fixture
def client(tmp_path, monkeypatch):
    """
    Create a fresh temporary database for each test.
    The real expenses.db is not used by the test client.
    """

    test_database = tmp_path / "expensewise_test.db"

    # Redirect all application database operations to the test database.
    monkeypatch.setattr(tracker, "DB", str(test_database))

    # Initialize the application's tables.
    tracker.init_db()

    # Add user_id columns where the current init_db() function
    # does not create them yet.
    connection = sqlite3.connect(test_database)

    try:
        connection.execute("PRAGMA foreign_keys = ON")

        tables_requiring_user_id = [
            "expenses",
            "income",
            "support_messages",
        ]

        for table in tables_requiring_user_id:
            columns = {
                row[1]
                for row in connection.execute(
                    f"PRAGMA table_info({table})"
                )
            }

            if "user_id" not in columns:
                connection.execute(
                    f"""
                    ALTER TABLE {table}
                    ADD COLUMN user_id INTEGER
                    REFERENCES users(id)
                    """
                )

        connection.commit()

    finally:
        connection.close()

    tracker.app.config.update(
        TESTING=True,
        SECRET_KEY="expensewise-test-secret-key",
    )

    with tracker.app.test_client() as test_client:
        yield test_client


@pytest.fixture
def registered_user(client):
    """Create and log in a standard test user."""

    user_data = {
        "name": "Test User",
        "email": "testuser@example.com",
        "password": "TestPassword123",
    }

    response = client.post(
        "/auth/register",
        json=user_data,
    )

    assert response.status_code == 201

    login_response = client.post(
        "/auth/login",
        json={
            "email": user_data["email"],
            "password": user_data["password"],
        },
    )

    assert login_response.status_code == 200

    return login_response.json["user"]


@pytest.fixture
def second_client(client):
    """
    Create a separate authenticated client
    for testing user data isolation.
    """

    other = tracker.app.test_client()

    registration = other.post(
        "/auth/register",
        json={
            "name": "Second User",
            "email": "second@example.com",
            "password": "SecondPassword123",
        },
    )

    assert registration.status_code == 201

    login = other.post(
        "/auth/login",
        json={
            "email": "second@example.com",
            "password": "SecondPassword123",
        },
    )

    assert login.status_code == 200

    return other
