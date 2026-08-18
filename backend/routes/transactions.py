import os
import datetime
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename

from config import Config
from db import execute_query
from routes.auth import token_required

transactions_bp = Blueprint('transactions', __name__)

DEFAULT_CATEGORIES = [
    # Incomes
    {'name': 'Salary', 'type': 'income', 'color': '#10B981', 'icon': 'briefcase'},
    {'name': 'Freelance', 'type': 'income', 'color': '#3B82F6', 'icon': 'code'},
    {'name': 'Investments', 'type': 'income', 'color': '#8B5CF6', 'icon': 'trending-up'},
    {'name': 'Business', 'type': 'income', 'color': '#F59E0B', 'icon': 'dollar-sign'},
    {'name': 'Other Income', 'type': 'income', 'color': '#6B7280', 'icon': 'plus-circle'},
    
    # Expenses
    {'name': 'Housing & Rent', 'type': 'expense', 'color': '#EF4444', 'icon': 'home'},
    {'name': 'Food & Dining', 'type': 'expense', 'color': '#F97316', 'icon': 'utensils'},
    {'name': 'Transportation', 'type': 'expense', 'color': '#EAB308', 'icon': 'car'},
    {'name': 'Utilities & Bills', 'type': 'expense', 'color': '#06B6D4', 'icon': 'zap'},
    {'name': 'Entertainment', 'type': 'expense', 'color': '#EC4899', 'icon': 'film'},
    {'name': 'Healthcare', 'type': 'expense', 'color': '#14B8A6', 'icon': 'activity'},
    {'name': 'Shopping', 'type': 'expense', 'color': '#A855F7', 'icon': 'shopping-bag'},
    {'name': 'Education', 'type': 'expense', 'color': '#6366F1', 'icon': 'book-open'},
    {'name': 'Subscriptions', 'type': 'expense', 'color': '#F43F5E', 'icon': 'tv'},
    {'name': 'Miscellaneous', 'type': 'expense', 'color': '#9CA3AF', 'icon': 'grid'}
]

def ensure_default_categories(user_id):
    # Check if user has default categories, if not create them
    cats = execute_query("SELECT id FROM categories WHERE user_id = %s OR user_id IS NULL", (user_id,), fetch_all=True)
    if not cats:
        for cat in DEFAULT_CATEGORIES:
            execute_query(
                "INSERT INTO categories (user_id, name, type, color, icon) VALUES (%s, %s, %s, %s, %s)",
                (user_id, cat['name'], cat['type'], cat['color'], cat['icon']),
                commit=True
            )

# --- Categories Endpoints ---
@transactions_bp.route('/categories', methods=['GET'])
@token_required
def get_categories(current_user):
    ensure_default_categories(current_user['id'])
    categories = execute_query(
        "SELECT * FROM categories WHERE user_id = %s OR user_id IS NULL ORDER BY name ASC",
        (current_user['id'],),
        fetch_all=True
    )
    return jsonify({'success': True, 'categories': categories}), 200

@transactions_bp.route('/categories', methods=['POST'])
@token_required
def add_category(current_user):
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    cat_type = data.get('type', 'expense').lower()
    color = data.get('color', '#3B82F6')
    icon = data.get('icon', 'tag')

    if not name or cat_type not in ['income', 'expense']:
        return jsonify({'success': False, 'message': 'Valid name and type (income/expense) required.'}), 400

    cat_id = execute_query(
        "INSERT INTO categories (user_id, name, type, color, icon) VALUES (%s, %s, %s, %s, %s)",
        (current_user['id'], name, cat_type, color, icon),
        commit=True
    )
    
    category = execute_query("SELECT * FROM categories WHERE id = %s", (cat_id,), fetch_one=True)
    return jsonify({'success': True, 'message': 'Category created!', 'category': category}), 201


# --- Incomes Endpoints ---
@transactions_bp.route('/incomes', methods=['GET'])
@token_required
def get_incomes(current_user):
    search = request.args.get('search', '').strip()
    category_id = request.args.get('category_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

    query = """
        SELECT i.*, c.name as category_name, c.color as category_color, c.icon as category_icon
        FROM incomes i
        LEFT JOIN categories c ON i.category_id = c.id
        WHERE i.user_id = %s
    """
    params = [current_user['id']]

    if search:
        query += " AND (i.title LIKE %s OR i.notes LIKE %s)"
        params.extend([f"%{search}%", f"%{search}%"])
    if category_id:
        query += " AND i.category_id = %s"
        params.append(category_id)
    if start_date:
        query += " AND i.date >= %s"
        params.append(start_date)
    if end_date:
        query += " AND i.date <= %s"
        params.append(end_date)

    query += " ORDER BY i.date DESC, i.id DESC"
    incomes = execute_query(query, params, fetch_all=True)

    return jsonify({'success': True, 'incomes': incomes}), 200

@transactions_bp.route('/incomes', methods=['POST'])
@token_required
def add_income(current_user):
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    amount = data.get('amount')
    category_id = data.get('category_id')
    date_val = data.get('date', datetime.date.today().strftime('%Y-%m-%d'))
    notes = data.get('notes', '').strip()

    if not title or amount is None or float(amount) <= 0:
        return jsonify({'success': False, 'message': 'Please provide a valid title and positive amount.'}), 400

    income_id = execute_query(
        "INSERT INTO incomes (user_id, title, amount, category_id, date, notes) VALUES (%s, %s, %s, %s, %s, %s)",
        (current_user['id'], title, float(amount), category_id, date_val, notes),
        commit=True
    )

    income = execute_query(
        """SELECT i.*, c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM incomes i LEFT JOIN categories c ON i.category_id = c.id WHERE i.id = %s""",
        (income_id,), fetch_one=True
    )

    return jsonify({'success': True, 'message': 'Income added successfully!', 'income': income}), 201

@transactions_bp.route('/incomes/<int:income_id>', methods=['PUT'])
@token_required
def update_income(current_user, income_id):
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    amount = data.get('amount')
    category_id = data.get('category_id')
    date_val = data.get('date')
    notes = data.get('notes', '').strip()

    existing = execute_query("SELECT id FROM incomes WHERE id = %s AND user_id = %s", (income_id, current_user['id']), fetch_one=True)
    if not existing:
        return jsonify({'success': False, 'message': 'Income entry not found.'}), 404

    execute_query(
        "UPDATE incomes SET title = %s, amount = %s, category_id = %s, date = %s, notes = %s WHERE id = %s",
        (title, float(amount), category_id, date_val, notes, income_id),
        commit=True
    )

    updated = execute_query(
        """SELECT i.*, c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM incomes i LEFT JOIN categories c ON i.category_id = c.id WHERE i.id = %s""",
        (income_id,), fetch_one=True
    )

    return jsonify({'success': True, 'message': 'Income updated successfully!', 'income': updated}), 200

@transactions_bp.route('/incomes/<int:income_id>', methods=['DELETE'])
@token_required
def delete_income(current_user, income_id):
    existing = execute_query("SELECT id FROM incomes WHERE id = %s AND user_id = %s", (income_id, current_user['id']), fetch_one=True)
    if not existing:
        return jsonify({'success': False, 'message': 'Income entry not found.'}), 404

    execute_query("DELETE FROM incomes WHERE id = %s", (income_id,), commit=True)
    return jsonify({'success': True, 'message': 'Income entry deleted.'}), 200


# --- Expenses Endpoints ---
@transactions_bp.route('/expenses', methods=['GET'])
@token_required
def get_expenses(current_user):
    search = request.args.get('search', '').strip()
    category_id = request.args.get('category_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

    query = """
        SELECT e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
        FROM expenses e
        LEFT JOIN categories c ON e.category_id = c.id
        WHERE e.user_id = %s
    """
    params = [current_user['id']]

    if search:
        query += " AND (e.title LIKE %s OR e.notes LIKE %s)"
        params.extend([f"%{search}%", f"%{search}%"])
    if category_id:
        query += " AND e.category_id = %s"
        params.append(category_id)
    if start_date:
        query += " AND e.date >= %s"
        params.append(start_date)
    if end_date:
        query += " AND e.date <= %s"
        params.append(end_date)

    query += " ORDER BY e.date DESC, e.id DESC"
    expenses = execute_query(query, params, fetch_all=True)

    return jsonify({'success': True, 'expenses': expenses}), 200

@transactions_bp.route('/expenses', methods=['POST'])
@token_required
def add_expense(current_user):
    # Form data or JSON handling for files
    receipt_url = None
    if 'receipt' in request.files:
        file = request.files['receipt']
        if file and file.filename != '':
            filename = secure_filename(file.filename)
            ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
            if ext in Config.ALLOWED_EXTENSIONS:
                new_fn = f"receipt_{current_user['id']}_{int(datetime.datetime.now().timestamp())}.{ext}"
                file.save(os.path.join(Config.RECEIPTS_FOLDER, new_fn))
                receipt_url = f"/uploads/receipts/{new_fn}"

    # Parameters can come from form or json
    if request.is_json:
        data = request.get_json() or {}
    else:
        data = request.form

    title = data.get('title', '').strip()
    amount = data.get('amount')
    category_id = data.get('category_id')
    date_val = data.get('date', datetime.date.today().strftime('%Y-%m-%d'))
    notes = data.get('notes', '').strip()
    if not receipt_url and data.get('receipt_url'):
        receipt_url = data.get('receipt_url')

    if not title or amount is None or float(amount) <= 0:
        return jsonify({'success': False, 'message': 'Please provide a valid title and positive expense amount.'}), 400

    expense_id = execute_query(
        "INSERT INTO expenses (user_id, title, amount, category_id, date, receipt_url, notes) VALUES (%s, %s, %s, %s, %s, %s, %s)",
        (current_user['id'], title, float(amount), category_id, date_val, receipt_url, notes),
        commit=True
    )

    expense = execute_query(
        """SELECT e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id WHERE e.id = %s""",
        (expense_id,), fetch_one=True
    )

    return jsonify({'success': True, 'message': 'Expense added successfully!', 'expense': expense}), 201

@transactions_bp.route('/expenses/<int:expense_id>', methods=['PUT'])
@token_required
def update_expense(current_user, expense_id):
    existing = execute_query("SELECT * FROM expenses WHERE id = %s AND user_id = %s", (expense_id, current_user['id']), fetch_one=True)
    if not existing:
        return jsonify({'success': False, 'message': 'Expense entry not found.'}), 404

    receipt_url = existing.get('receipt_url')
    if 'receipt' in request.files:
        file = request.files['receipt']
        if file and file.filename != '':
            filename = secure_filename(file.filename)
            ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
            if ext in Config.ALLOWED_EXTENSIONS:
                new_fn = f"receipt_{current_user['id']}_{int(datetime.datetime.now().timestamp())}.{ext}"
                file.save(os.path.join(Config.RECEIPTS_FOLDER, new_fn))
                receipt_url = f"/uploads/receipts/{new_fn}"

    if request.is_json:
        data = request.get_json() or {}
    else:
        data = request.form

    title = data.get('title', existing['title']).strip()
    amount = data.get('amount', existing['amount'])
    category_id = data.get('category_id', existing['category_id'])
    date_val = data.get('date', existing['date'])
    notes = data.get('notes', existing['notes']).strip()

    execute_query(
        "UPDATE expenses SET title = %s, amount = %s, category_id = %s, date = %s, receipt_url = %s, notes = %s WHERE id = %s",
        (title, float(amount), category_id, date_val, receipt_url, notes, expense_id),
        commit=True
    )

    updated = execute_query(
        """SELECT e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id WHERE e.id = %s""",
        (expense_id,), fetch_one=True
    )

    return jsonify({'success': True, 'message': 'Expense updated successfully!', 'expense': updated}), 200

@transactions_bp.route('/expenses/<int:expense_id>', methods=['DELETE'])
@token_required
def delete_expense(current_user, expense_id):
    existing = execute_query("SELECT id FROM expenses WHERE id = %s AND user_id = %s", (expense_id, current_user['id']), fetch_one=True)
    if not existing:
        return jsonify({'success': False, 'message': 'Expense entry not found.'}), 404

    execute_query("DELETE FROM expenses WHERE id = %s", (expense_id,), commit=True)
    return jsonify({'success': True, 'message': 'Expense entry deleted.'}), 200

# --- Unified Recent Transactions ---
@transactions_bp.route('/recent-transactions', methods=['GET'])
@token_required
def recent_transactions(current_user):
    limit = int(request.args.get('limit', 10))
    
    incomes = execute_query(
        """SELECT i.id, i.title, i.amount, i.date, 'income' as type, i.notes, NULL as receipt_url,
                  c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM incomes i LEFT JOIN categories c ON i.category_id = c.id
           WHERE i.user_id = %s""",
        (current_user['id'],), fetch_all=True
    )
    
    expenses = execute_query(
        """SELECT e.id, e.title, e.amount, e.date, 'expense' as type, e.notes, e.receipt_url,
                  c.name as category_name, c.color as category_color, c.icon as category_icon
           FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
           WHERE e.user_id = %s""",
        (current_user['id'],), fetch_all=True
    )

    combined = incomes + expenses
    combined.sort(key=lambda x: x['date'], reverse=True)

    return jsonify({'success': True, 'transactions': combined[:limit]}), 200
