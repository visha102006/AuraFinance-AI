import sqlite3
import os
from config import Config

def get_db_connection():
    if Config.DB_TYPE == 'sqlite':
        conn = sqlite3.connect(Config.SQLITE_PATH)
        conn.row_factory = sqlite3.Row
        # Enable foreign keys in SQLite
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn
    else:
        # MySQL implementation using mysql.connector / pymysql if configured
        import pymysql
        conn = pymysql.connect(
            host=Config.MYSQL_HOST,
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            database=Config.MYSQL_DB,
            port=Config.MYSQL_PORT,
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=True
        )
        return conn

def execute_query(query, params=(), fetch_one=False, fetch_all=False, commit=False):
    conn = get_db_connection()
    try:
        if Config.DB_TYPE == 'sqlite':
            cursor = conn.cursor()
            # Convert MySQL query placeholders (%s) to SQLite (?) if any
            sqlite_query = query.replace('%s', '?')
            cursor.execute(sqlite_query, params)
            
            result = None
            if fetch_one:
                row = cursor.fetchone()
                result = dict(row) if row else None
            elif fetch_all:
                rows = cursor.fetchall()
                result = [dict(row) for row in rows]
            
            if commit:
                conn.commit()
                last_id = cursor.lastrowid
                return last_id
            
            return result
        else:
            cursor = conn.cursor()
            cursor.execute(query, params)
            result = None
            if fetch_one:
                result = cursor.fetchone()
            elif fetch_all:
                result = cursor.fetchall()
            
            if commit:
                last_id = cursor.lastrowid
                return last_id
                
            return result
    finally:
        conn.close()

def init_db():
    # Ensure upload directories exist
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(Config.RECEIPTS_FOLDER, exist_ok=True)
    os.makedirs(Config.AVATARS_FOLDER, exist_ok=True)
    
    # Initialize DB tables from schema.sql if SQLite
    if Config.DB_TYPE == 'sqlite':
        schema_path = os.path.join(Config.BASE_DIR, 'schema.sql')
        if os.path.exists(schema_path):
            with open(schema_path, 'r', encoding='utf-8') as f:
                schema_sql = f.read()
            conn = sqlite3.connect(Config.SQLITE_PATH)
            conn.executescript(schema_sql)
            conn.close()
            print("[DB] SQLite Database initialized successfully.")
