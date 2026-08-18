from flask import Blueprint, request, jsonify
from db import execute_query
from routes.auth import token_required, admin_required

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/stats', methods=['GET'])
@admin_required
def admin_stats(current_user):
    total_users = execute_query("SELECT COUNT(*) as count FROM users", fetch_one=True)['count']
    total_incomes = execute_query("SELECT SUM(amount) as total FROM incomes", fetch_one=True)['total'] or 0.0
    total_expenses = execute_query("SELECT SUM(amount) as total FROM expenses", fetch_one=True)['total'] or 0.0
    pending_feedback = execute_query("SELECT COUNT(*) as count FROM feedback WHERE status = 'pending'", fetch_one=True)['count']

    recent_users = execute_query(
        "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5",
        fetch_all=True
    )

    return jsonify({
        'success': True,
        'stats': {
            'total_users': total_users,
            'total_incomes': round(total_incomes, 2),
            'total_expenses': round(total_expenses, 2),
            'pending_feedback': pending_feedback
        },
        'recent_users': recent_users
    }), 200

@admin_bp.route('/users', methods=['GET'])
@admin_required
def list_users(current_user):
    users = execute_query(
        "SELECT id, name, email, role, avatar_url, created_at FROM users ORDER BY id DESC",
        fetch_all=True
    )
    return jsonify({'success': True, 'users': users}), 200

@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@admin_required
def update_user_role(current_user, user_id):
    data = request.get_json() or {}
    new_role = data.get('role', 'user')

    if new_role not in ['user', 'admin']:
        return jsonify({'success': False, 'message': 'Invalid role specified.'}), 400

    execute_query("UPDATE users SET role = %s WHERE id = %s", (new_role, user_id), commit=True)
    return jsonify({'success': True, 'message': f'User role updated to {new_role}.'}), 200

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(current_user, user_id):
    if user_id == current_user['id']:
        return jsonify({'success': False, 'message': 'You cannot delete your own admin account.'}), 400

    execute_query("DELETE FROM users WHERE id = %s", (user_id,), commit=True)
    return jsonify({'success': True, 'message': 'User account deleted.'}), 200

# Public or User Feedback submission
@admin_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    data = request.get_json() or {}
    subject = data.get('subject', '').strip()
    message = data.get('message', '').strip()
    rating = int(data.get('rating', 5))
    user_id = data.get('user_id')

    if not subject or not message:
        return jsonify({'success': False, 'message': 'Subject and message are required.'}), 400

    execute_query(
        "INSERT INTO feedback (user_id, subject, message, rating) VALUES (%s, %s, %s, %s)",
        (user_id, subject, message, rating),
        commit=True
    )

    return jsonify({'success': True, 'message': 'Thank you! Your feedback has been submitted.'}), 201

@admin_bp.route('/feedback', methods=['GET'])
@admin_required
def list_feedback(current_user):
    feedback_list = execute_query(
        """SELECT f.*, u.name as user_name, u.email as user_email
           FROM feedback f LEFT JOIN users u ON f.user_id = u.id
           ORDER BY f.created_at DESC""",
        fetch_all=True
    )
    return jsonify({'success': True, 'feedback': feedback_list}), 200

@admin_bp.route('/feedback/<int:feedback_id>/status', methods=['PUT'])
@admin_required
def update_feedback_status(current_user, feedback_id):
    data = request.get_json() or {}
    status = data.get('status', 'reviewed')

    execute_query("UPDATE feedback SET status = %s WHERE id = %s", (status, feedback_id), commit=True)
    return jsonify({'success': True, 'message': f'Feedback status updated to {status}.'}), 200
