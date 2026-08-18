import datetime
from flask import Blueprint, request, jsonify

from db import execute_query
from routes.auth import token_required

budgets_bp = Blueprint('budgets', __name__)

@budgets_bp.route('', methods=['GET'])
@token_required
def get_budgets(current_user):
    now = datetime.datetime.now()
    month = int(request.args.get('month', now.month))
    year = int(request.args.get('year', now.year))

    # Fetch user budgets for the specified month & year
    budgets = execute_query(
        """SELECT b.*, c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM budgets b
           LEFT JOIN categories c ON b.category_id = c.id
           WHERE b.user_id = %s AND b.month = %s AND b.year = %s""",
        (current_user['id'], month, year),
        fetch_all=True
    )

    # Fetch actual spent per category for the month
    # Format month as 2 digits for SQL date matching (YYYY-MM-%)
    month_str = f"{year:04d}-{month:02d}%"
    spent_records = execute_query(
        """SELECT category_id, SUM(amount) as total_spent
           FROM expenses
           WHERE user_id = %s AND date LIKE %s
           GROUP BY category_id""",
        (current_user['id'], month_str),
        fetch_all=True
    )

    spent_map = {r['category_id']: r['total_spent'] for r in spent_records}
    
    total_spent_overall = execute_query(
        """SELECT SUM(amount) as total FROM expenses WHERE user_id = %s AND date LIKE %s""",
        (current_user['id'], month_str),
        fetch_one=True
    )
    overall_spent = (total_spent_overall.get('total') or 0.0) if total_spent_overall else 0.0

    # Build enriched budget list with spent and progress calculation
    result_budgets = []
    total_budget_limit = 0.0

    for b in budgets:
        cat_id = b['category_id']
        spent = spent_map.get(cat_id, 0.0)
        limit_val = b['monthly_limit']
        total_budget_limit += limit_val
        pct = (spent / limit_val * 100) if limit_val > 0 else 0

        status = 'normal'
        if pct >= 100:
            status = 'exceeded'
        elif pct >= 75:
            status = 'warning'

        b_dict = dict(b)
        b_dict['spent'] = spent
        b_dict['remaining'] = max(0.0, limit_val - spent)
        b_dict['percentage'] = round(pct, 1)
        b_dict['status'] = status
        result_budgets.append(b_dict)

    overall_pct = (overall_spent / total_budget_limit * 100) if total_budget_limit > 0 else 0

    return jsonify({
        'success': True,
        'month': month,
        'year': year,
        'budgets': result_budgets,
        'summary': {
            'total_budget': total_budget_limit,
            'total_spent': overall_spent,
            'remaining_budget': max(0.0, total_budget_limit - overall_spent),
            'percentage_used': round(overall_pct, 1),
            'status': 'exceeded' if overall_pct >= 100 else ('warning' if overall_pct >= 75 else 'normal')
        }
    }), 200

@budgets_bp.route('', methods=['POST'])
@token_required
def set_budget(current_user):
    data = request.get_json() or {}
    category_id = data.get('category_id') # Can be None for overall or specific category
    monthly_limit = data.get('monthly_limit')
    now = datetime.datetime.now()
    month = int(data.get('month', now.month))
    year = int(data.get('year', now.year))

    if monthly_limit is None or float(monthly_limit) <= 0:
        return jsonify({'success': False, 'message': 'Valid positive budget limit is required.'}), 400

    # Check if budget entry already exists for this category/month/year
    if category_id:
        existing = execute_query(
            "SELECT id FROM budgets WHERE user_id = %s AND category_id = %s AND month = %s AND year = %s",
            (current_user['id'], category_id, month, year),
            fetch_one=True
        )
    else:
        existing = execute_query(
            "SELECT id FROM budgets WHERE user_id = %s AND category_id IS NULL AND month = %s AND year = %s",
            (current_user['id'], month, year),
            fetch_one=True
        )

    if existing:
        execute_query(
            "UPDATE budgets SET monthly_limit = %s WHERE id = %s",
            (float(monthly_limit), existing['id']),
            commit=True
        )
        budget_id = existing['id']
    else:
        budget_id = execute_query(
            "INSERT INTO budgets (user_id, category_id, monthly_limit, month, year) VALUES (%s, %s, %s, %s, %s)",
            (current_user['id'], category_id, float(monthly_limit), month, year),
            commit=True
        )

    return jsonify({
        'success': True,
        'message': 'Budget updated successfully!',
        'budget_id': budget_id
    }), 200

@budgets_bp.route('/<int:budget_id>', methods=['DELETE'])
@token_required
def delete_budget(current_user, budget_id):
    existing = execute_query("SELECT id FROM budgets WHERE id = %s AND user_id = %s", (budget_id, current_user['id']), fetch_one=True)
    if not existing:
        return jsonify({'success': False, 'message': 'Budget entry not found.'}), 404

    execute_query("DELETE FROM budgets WHERE id = %s", (budget_id,), commit=True)
    return jsonify({'success': True, 'message': 'Budget entry deleted.'}), 200
