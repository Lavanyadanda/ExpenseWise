import hashlib
import sqlite3
from urllib.parse import urlparse, parse_qs

import pytest
import app as tracker


GENERIC_MESSAGE = (
    "If an account exists with this email, "
    "password reset instructions will be sent."
)


@pytest.fixture
def captured_reset_link(monkeypatch):
    """Capture the reset link instead of sending a real email."""
    captured = {}

    def fake_send_email(email, reset_link):
        captured["email"] = email
        captured["reset_link"] = reset_link

    monkeypatch.setattr(
        tracker,
        "send_password_reset_email",
        fake_send_email
    )

    return captured


def request_reset(client, email):
    return client.post(
        "/auth/forgot-password",
        json={"email": email}
    )


def get_token_from_link(reset_link):
    parsed_url = urlparse(reset_link)
    query = parse_qs(parsed_url.query)
    return query["token"][0]


def test_forgot_password_generates_reset_link(
    client,
    registered_user,
    captured_reset_link
):
    response = request_reset(
        client,
        "testuser@example.com"
    )

    assert response.status_code == 200
    assert response.json["message"] == GENERIC_MESSAGE

    assert captured_reset_link["email"] == "testuser@example.com"
    assert "/reset-password?token=" in captured_reset_link["reset_link"]

    token = get_token_from_link(
        captured_reset_link["reset_link"]
    )

    assert len(token) > 20


def test_forgot_password_unknown_email_returns_generic_response(
    client,
    captured_reset_link
):
    response = request_reset(
        client,
        "unknown@example.com"
    )

    assert response.status_code == 200
    assert response.json["message"] == GENERIC_MESSAGE

    # No email should be sent for an unknown account.
    assert captured_reset_link == {}


def test_password_reset_updates_password(
    client,
    registered_user,
    captured_reset_link
):
    request_reset(client, "testuser@example.com")

    token = get_token_from_link(
        captured_reset_link["reset_link"]
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "token": token,
            "new_password": "NewPassword123"
        }
    )

    assert response.status_code == 200

    # The reset route clears the current session.
    # Log in again using the new password.
    login_response = client.post(
        "/auth/login",
        json={
            "email": "testuser@example.com",
            "password": "NewPassword123"
        }
    )

    assert login_response.status_code == 200


def test_password_reset_token_cannot_be_reused(
    client,
    registered_user,
    captured_reset_link
):
    request_reset(client, "testuser@example.com")

    token = get_token_from_link(
        captured_reset_link["reset_link"]
    )

    first_response = client.post(
        "/auth/reset-password",
        json={
            "token": token,
            "new_password": "NewPassword123"
        }
    )

    assert first_response.status_code == 200

    second_response = client.post(
        "/auth/reset-password",
        json={
            "token": token,
            "new_password": "AnotherPassword123"
        }
    )

    assert second_response.status_code == 400
    assert second_response.json["error"] == (
        "Invalid or expired reset link"
    )


def test_expired_password_reset_token_is_rejected(
    client,
    registered_user,
    captured_reset_link
):
    request_reset(client, "testuser@example.com")

    token = get_token_from_link(
        captured_reset_link["reset_link"]
    )

    token_hash = hashlib.sha256(
        token.encode()
    ).hexdigest()

    connection = sqlite3.connect(tracker.DB)

    try:
        connection.execute(
            """
            UPDATE password_reset_tokens
            SET expires_at = ?
            WHERE token_hash = ?
            """,
            ("2000-01-01T00:00:00+00:00", token_hash)
        )

        connection.commit()
    finally:
        connection.close()

    response = client.post(
        "/auth/reset-password",
        json={
            "token": token,
            "new_password": "NewPassword123"
        }
    )

    assert response.status_code == 400
    assert response.json["error"] == (
        "Invalid or expired reset link"
    )


def test_invalid_password_reset_token_is_rejected(client):
    response = client.post(
        "/auth/reset-password",
        json={
            "token": "this-is-not-a-valid-token",
            "new_password": "NewPassword123"
        }
    )

    assert response.status_code == 400
    assert response.json["error"] == (
        "Invalid or expired reset link"
    )
