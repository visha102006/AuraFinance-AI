import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    BASE_DIR = BASE_DIR
    SECRET_KEY = os.environ.get('SECRET_KEY', 'pfms_super_secret_jwt_key_2026_modern_ai')
    JWT_EXPIRATION_HOURS = 24
    
    # DB configuration: defaults to SQLite for instant local execution, configurable to MySQL
    DB_TYPE = os.environ.get('DB_TYPE', 'sqlite') # 'sqlite' or 'mysql'
    SQLITE_PATH = os.path.join(BASE_DIR, 'pfms.db')
    
    MYSQL_HOST = os.environ.get('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.environ.get('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD', 'root')
    MYSQL_DB = os.environ.get('MYSQL_DB', 'pfms_db')
    MYSQL_PORT = int(os.environ.get('MYSQL_PORT', 3306))
    
    # Upload directories
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    RECEIPTS_FOLDER = os.path.join(UPLOAD_FOLDER, 'receipts')
    AVATARS_FOLDER = os.path.join(UPLOAD_FOLDER, 'avatars')
    
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'webp'}
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max file size
