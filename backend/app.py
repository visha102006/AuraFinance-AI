import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import Config
from db import init_db
from seed_data import seed_database

# Blueprints
from routes.auth import auth_bp
from routes.transactions import transactions_bp
from routes.budgets import budgets_bp
from routes.ai import ai_bp
from routes.reports import reports_bp
from routes.admin import admin_bp

def create_app():
    app = Flask(__name__, static_folder=Config.UPLOAD_FOLDER)
    app.config.from_object(Config)

    # Enable CORS for all frontend origins
    CORS(app, resources={r"/api/*": {"origins": "*"}, r"/uploads/*": {"origins": "*"}})

    # Initialize DB and seed initial sample data
    with app.app_context():
        seed_database()

    # Register API Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(transactions_bp, url_prefix='/api')
    app.register_blueprint(budgets_bp, url_prefix='/api/budgets')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    # Serve static uploaded files (Receipts & Avatars)
    @app.route('/uploads/<path:filename>')
    def uploaded_file(filename):
        return send_from_directory(Config.UPLOAD_FOLDER, filename)

    # Health check route
    @app.route('/api/health', methods=['GET'])
    def health():
        return jsonify({
            'status': 'healthy',
            'app': 'AI-Powered Expense Tracker & Personal Finance Management System API',
            'version': '1.0.0',
            'db_type': Config.DB_TYPE
        }), 200

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5000))
    print(f"===============================================================")
    print(f"  AI-Powered PFMS Backend Server running on http://127.0.0.1:{port}")
    print(f"===============================================================")
    app.run(host='0.0.0.0', port=port, debug=True)
