from flask import Blueprint, jsonify
from db import execute_query
from routes.auth import token_required
from ai_engine.predictor import predict_future_expenses
from ai_engine.anomaly import detect_unusual_spending
from ai_engine.insights import generate_financial_insights

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/analysis', methods=['GET'])
@token_required
def full_ai_analysis(current_user):
    user_id = current_user['id']

    # Fetch user transactions
    expenses = execute_query(
        """SELECT e.id, e.title, e.amount, e.date, c.name as category_name
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s ORDER BY e.date ASC""",
        (user_id,), fetch_all=True
    )

    incomes = execute_query(
        """SELECT i.amount FROM incomes i WHERE i.user_id = %s""",
        (user_id,), fetch_all=True
    )

    total_income = sum(float(i['amount']) for i in incomes)
    total_expense = sum(float(e['amount']) for e in expenses)

    # Category breakdown for expenses
    cat_expenses = execute_query(
        """SELECT c.name, SUM(e.amount) as amount, c.color
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s GROUP BY c.name, c.color""",
        (user_id,), fetch_all=True
    )

    # Run ML models
    forecast = predict_future_expenses(expenses)
    anomalies = detect_unusual_spending(expenses)
    insights = generate_financial_insights(total_income, total_expense, cat_expenses, expenses[-10:] if expenses else [])

    return jsonify({
        'success': True,
        'predictions': forecast,
        'anomalies': anomalies,
        'insights': insights,
        'summary': {
            'total_income': round(total_income, 2),
            'total_expense': round(total_expense, 2),
            'net_balance': round(total_income - total_expense, 2)
        }
    }), 200

@ai_bp.route('/predictions', methods=['GET'])
@token_required
def get_predictions(current_user):
    expenses = execute_query(
        """SELECT e.amount, e.date, c.name as category_name
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s ORDER BY e.date ASC""",
        (current_user['id'],), fetch_all=True
    )
    forecast = predict_future_expenses(expenses)
    return jsonify({'success': True, 'predictions': forecast}), 200

@ai_bp.route('/anomalies', methods=['GET'])
@token_required
def get_anomalies(current_user):
    expenses = execute_query(
        """SELECT e.id, e.title, e.amount, e.date, c.name as category_name
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s ORDER BY e.date DESC""",
        (current_user['id'],), fetch_all=True
    )
    anomalies = detect_unusual_spending(expenses)
    return jsonify({'success': True, 'anomalies': anomalies}), 200
