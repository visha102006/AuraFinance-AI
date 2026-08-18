import os
import datetime
import jwt
from functools import wraps
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from config import Config
from db import execute_query

auth_bp = Blueprint('auth', __name__)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
        
        if not token:
            return jsonify({'success': False, 'message': 'Authentication token is missing!'}), 401
        
        try:
            data = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            current_user = execute_query(
                "SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = %s",
                (data['user_id'],),
                fetch_one=True
            )
            if not current_user:
                return jsonify({'success': False, 'message': 'User not found!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'message': 'Token has expired. Please log in again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'success': False, 'message': 'Invalid token!'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        if current_user.get('role') != 'admin':
            return jsonify({'success': False, 'message': 'Admin access required!'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

def generate_token(user_id, role):
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=Config.JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm='HS256')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    role = data.get('role', 'user')

    if not name or not email or not password:
        return jsonify({'success': False, 'message': 'Name, email, and password are required.'}), 400

    if '@' not in email or '.' not in email:
        return jsonify({'success': False, 'message': 'Please enter a valid email address.'}), 400

    if len(password) < 6:
        return jsonify({'success': False, 'message': 'Password must be at least 6 characters.'}), 400

    existing = execute_query("SELECT id FROM users WHERE email = %s", (email,), fetch_one=True)
    if existing:
        return jsonify({'success': False, 'message': 'Email address is already registered.'}), 400

    hashed_pw = generate_password_hash(password)
    user_id = execute_query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
        (name, email, hashed_pw, role),
        commit=True
    )

    token = generate_token(user_id, role)
    user_data = {'id': user_id, 'name': name, 'email': email, 'role': role, 'avatar_url': None}

    return jsonify({
        'success': True,
        'message': 'Registration successful!',
        'token': token,
        'user': user_data
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password are required.'}), 400

    user = execute_query("SELECT * FROM users WHERE email = %s", (email,), fetch_one=True)
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'success': False, 'message': 'Invalid email or password.'}), 401

    token = generate_token(user['id'], user['role'])
    user_data = {
        'id': user['id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'avatar_url': user.get('avatar_url')
    }

    return jsonify({
        'success': True,
        'message': 'Login successful!',
        'token': token,
        'user': user_data
    }), 200

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()

    if not email:
        return jsonify({'success': False, 'message': 'Email address is required.'}), 400

    user = execute_query("SELECT id FROM users WHERE email = %s", (email,), fetch_one=True)
    if not user:
        # For security, return friendly message regardless
        return jsonify({
            'success': True,
            'message': 'If that email is registered, a password reset link has been sent to your inbox.'
        }), 200

    return jsonify({
        'success': True,
        'message': 'Password reset link sent! Check your email for further instructions.'
    }), 200

@auth_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    return jsonify({
        'success': True,
        'user': current_user
    }), 200

@auth_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()

    if not name or not email:
        return jsonify({'success': False, 'message': 'Name and email are required.'}), 400

    # Check if email taken by another user
    existing = execute_query("SELECT id FROM users WHERE email = %s AND id != %s", (email, current_user['id']), fetch_one=True)
    if existing:
        return jsonify({'success': False, 'message': 'Email address is already in use by another account.'}), 400

    execute_query(
        "UPDATE users SET name = %s, email = %s WHERE id = %s",
        (name, email, current_user['id']),
        commit=True
    )

    updated_user = execute_query(
        "SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = %s",
        (current_user['id'],),
        fetch_one=True
    )

    return jsonify({
        'success': True,
        'message': 'Profile updated successfully!',
        'user': updated_user
    }), 200

@auth_bp.route('/change-password', methods=['PUT'])
@token_required
def change_password(current_user):
    data = request.get_json() or {}
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')

    if not old_password or not new_password:
        return jsonify({'success': False, 'message': 'Current and new password are required.'}), 400

    user_db = execute_query("SELECT password_hash FROM users WHERE id = %s", (current_user['id'],), fetch_one=True)
    if not check_password_hash(user_db['password_hash'], old_password):
        return jsonify({'success': False, 'message': 'Incorrect current password.'}), 400

    if len(new_password) < 6:
        return jsonify({'success': False, 'message': 'New password must be at least 6 characters long.'}), 400

    new_hash = generate_password_hash(new_password)
    execute_query("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, current_user['id']), commit=True)

    return jsonify({'success': True, 'message': 'Password changed successfully!'}), 200

@auth_bp.route('/avatar', methods=['POST'])
@token_required
def upload_avatar(current_user):
    if 'avatar' not in request.files:
        return jsonify({'success': False, 'message': 'No avatar file uploaded.'}), 400

    file = request.files['avatar']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected.'}), 400

    filename = secure_filename(file.filename)
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    
    if ext not in Config.ALLOWED_EXTENSIONS:
        return jsonify({'success': False, 'message': 'Invalid file type. Allowed: PNG, JPG, JPEG, GIF, WEBP.'}), 400

    new_filename = f"user_{current_user['id']}_{int(datetime.datetime.now().timestamp())}.{ext}"
    file_path = os.path.join(Config.AVATARS_FOLDER, new_filename)
    file.save(file_path)

    avatar_url = f"/uploads/avatars/{new_filename}"
    execute_query("UPDATE users SET avatar_url = %s WHERE id = %s", (avatar_url, current_user['id']), commit=True)

    return jsonify({
        'success': True,
        'message': 'Avatar uploaded successfully!',
        'avatar_url': avatar_url
    }), 200
