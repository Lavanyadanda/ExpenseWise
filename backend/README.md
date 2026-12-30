# Expense Tracker API
A REST API to record expenses, built with Python, Flask and SQLite.

## Setup (once)
    python3.11 -m pip install flask

## Run
    cd ~/Downloads/expense-tracker-api
    python3.11 app.py
Stop the server with Control+C. Run the commands below in a second Terminal window.

## Add
    curl -X POST http://127.0.0.1:5002/expenses -H "Content-Type: application/json" -d '{"amount":120,"category":"food","date":"2026-12-24"}'

## View
    curl http://127.0.0.1:5002/expenses
    curl http://127.0.0.1:5002/expenses/1
    curl "http://127.0.0.1:5002/expenses?category=food"
    curl "http://127.0.0.1:5002/expenses/total?month=2026-12"

## Update
    curl -X PUT http://127.0.0.1:5002/expenses/1 -H "Content-Type: application/json" -d '{"amount":200,"category":"travel","date":"2026-12-24"}'

## Delete
    curl -X DELETE http://127.0.0.1:5002/expenses/1

## Test
    python3.11 -m pip install pytest
    python3.11 -m pytest
