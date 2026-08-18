import io
import datetime
from flask import Blueprint, request, jsonify, send_file
import pandas as pd

from db import execute_query
from routes.auth import token_required

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/analytics', methods=['GET'])
@token_required
def get_analytics(current_user):
    user_id = current_user['id']
    month = request.args.get('month') # Optional filter YYYY-MM

    # Expense by category (Pie chart)
    cat_query = """
        SELECT c.name, c.color, SUM(e.amount) as total
        FROM expenses e
        LEFT JOIN categories c ON e.category_id = c.id
        WHERE e.user_id = %s
    """
    params = [user_id]
    if month:
        cat_query += " AND e.date LIKE %s"
        params.append(f"{month}%")
    cat_query += " GROUP BY c.name, c.color ORDER BY total DESC"
    
    category_spending = execute_query(cat_query, params, fetch_all=True)

    # Monthly comparison (Incomes vs Expenses Bar Chart)
    monthly_income = execute_query(
        """SELECT strftime('%Y-%m', date) as month_str, SUM(amount) as total
           FROM incomes WHERE user_id = %s GROUP BY month_str ORDER BY month_str ASC""",
        (user_id,), fetch_all=True
    )

    monthly_expense = execute_query(
        """SELECT strftime('%Y-%m', date) as month_str, SUM(amount) as total
           FROM expenses WHERE user_id = %s GROUP BY month_str ORDER BY month_str ASC""",
        (user_id,), fetch_all=True
    )

    # Combine months
    all_months = sorted(list(set([m['month_str'] for m in monthly_income if m['month_str']] + [m['month_str'] for m in monthly_expense if m['month_str']])))
    inc_map = {m['month_str']: m['total'] for m in monthly_income if m['month_str']}
    exp_map = {m['month_str']: m['total'] for m in monthly_expense if m['month_str']}

    comparison_labels = all_months if all_months else [datetime.datetime.now().strftime('%Y-%m')]
    comparison_income = [round(inc_map.get(m, 0.0), 2) for m in comparison_labels]
    comparison_expense = [round(exp_map.get(m, 0.0), 2) for m in comparison_labels]

    # Daily trend for line chart
    trend_query = """
        SELECT date, SUM(amount) as total FROM expenses WHERE user_id = %s
    """
    t_params = [user_id]
    if month:
        trend_query += " AND date LIKE %s"
        t_params.append(f"{month}%")
    trend_query += " GROUP BY date ORDER BY date ASC"
    
    daily_trend = execute_query(trend_query, t_params, fetch_all=True)

    return jsonify({
        'success': True,
        'pie_chart': category_spending,
        'bar_chart': {
            'labels': comparison_labels,
            'income': comparison_income,
            'expense': comparison_expense
        },
        'line_chart': daily_trend
    }), 200

@reports_bp.route('/export/excel', methods=['GET'])
@token_required
def export_excel(current_user):
    user_id = current_user['id']

    incomes = execute_query(
        """SELECT i.id, i.date, i.title, i.amount, c.name as category, i.notes
           FROM incomes i LEFT JOIN categories c ON i.category_id = c.id
           WHERE i.user_id = %s ORDER BY i.date DESC""",
        (user_id,), fetch_all=True
    )

    expenses = execute_query(
        """SELECT e.id, e.date, e.title, e.amount, c.name as category, e.notes
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s ORDER BY e.date DESC""",
        (user_id,), fetch_all=True
    )

    df_inc = pd.DataFrame(incomes) if incomes else pd.DataFrame(columns=['id', 'date', 'title', 'amount', 'category', 'notes'])
    df_exp = pd.DataFrame(expenses) if expenses else pd.DataFrame(columns=['id', 'date', 'title', 'amount', 'category', 'notes'])

    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df_inc.to_excel(writer, sheet_name='Incomes', index=False)
        df_exp.to_excel(writer, sheet_name='Expenses', index=False)
    
    output.seek(0)
    filename = f"Financial_Report_{current_user['name'].replace(' ', '_')}_{datetime.date.today()}.xlsx"
    
    return send_file(
        output,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=filename
    )
