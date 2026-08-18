import os
import datetime
import random
from werkzeug.security import generate_password_hash
from db import get_db_connection, execute_query, init_db
from routes.transactions import DEFAULT_CATEGORIES

def seed_database():
    init_db()
    print("[Seed] Initializing database seeding...")

    # Check if admin exists
    admin = execute_query("SELECT id FROM users WHERE email = %s", ('admin@pfms.com',), fetch_one=True)
    if not admin:
        admin_id = execute_query(
            "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
            ('System Administrator', 'admin@pfms.com', generate_password_hash('admin123'), 'admin'),
            commit=True
        )
        print(f"[Seed] Created Admin User (id: {admin_id}, email: admin@pfms.com, pass: admin123)")

    # Check if demo user exists
    user = execute_query("SELECT id FROM users WHERE email = %s", ('user@pfms.com',), fetch_one=True)
    if not user:
        user_id = execute_query(
            "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
            ('Alex Morgan', 'user@pfms.com', generate_password_hash('user123'), 'user'),
            commit=True
        )
        print(f"[Seed] Created Demo User (id: {user_id}, email: user@pfms.com, pass: user123)")
    else:
        user_id = user['id']

    # Ensure categories for demo user
    cat_ids = {}
    for cat in DEFAULT_CATEGORIES:
        existing = execute_query(
            "SELECT id FROM categories WHERE (user_id = %s OR user_id IS NULL) AND name = %s",
            (user_id, cat['name']),
            fetch_one=True
        )
        if not existing:
            cid = execute_query(
                "INSERT INTO categories (user_id, name, type, color, icon) VALUES (%s, %s, %s, %s, %s)",
                (user_id, cat['name'], cat['type'], cat['color'], cat['icon']),
                commit=True
            )
            cat_ids[cat['name']] = cid
        else:
            cat_ids[cat['name']] = existing['id']

    # Seed Incomes over past 4 months
    today = datetime.date.today()
    income_count = execute_query("SELECT COUNT(*) as count FROM incomes WHERE user_id = %s", (user_id,), fetch_one=True)['count']
    
    if income_count == 0:
        print("[Seed] Adding sample income records...")
        salary_cat = cat_ids.get('Salary')
        freelance_cat = cat_ids.get('Freelance')
        investment_cat = cat_ids.get('Investments')

        for i in range(4, -1, -1):
            m_date = today - datetime.timedelta(days=i*30)
            month_str = m_date.strftime('%Y-%m-01')
            mid_month = m_date.strftime('%Y-%m-15')

            # Salary
            execute_query(
                "INSERT INTO incomes (user_id, title, amount, category_id, date, notes) VALUES (%s, %s, %s, %s, %s, %s)",
                (user_id, 'Monthly Tech Lead Salary', 5500.00, salary_cat, month_str, 'Direct deposit paycheck'),
                commit=True
            )
            # Freelance project
            execute_query(
                "INSERT INTO incomes (user_id, title, amount, category_id, date, notes) VALUES (%s, %s, %s, %s, %s, %s)",
                (user_id, 'UI/UX Design Consulting', random.choice([850.0, 1200.0, 950.0]), freelance_cat, mid_month, 'Client project milestone'),
                commit=True
            )
            # Dividend
            if i % 2 == 0:
                execute_query(
                    "INSERT INTO incomes (user_id, title, amount, category_id, date, notes) VALUES (%s, %s, %s, %s, %s, %s)",
                    (user_id, 'Quarterly Stock Dividends', 320.50, investment_cat, mid_month, 'S&P 500 Index fund payout'),
                    commit=True
                )

    # Seed Expenses over past 4 months
    expense_count = execute_query("SELECT COUNT(*) as count FROM expenses WHERE user_id = %s", (user_id,), fetch_one=True)['count']
    if expense_count == 0:
        print("[Seed] Adding sample expense records...")
        sample_expenses = [
            ('Apartment Rent', 1800.00, 'Housing & Rent', 'Monthly lease payment'),
            ('Supermarket Grocery Shopping', 245.50, 'Food & Dining', 'Weekly household groceries'),
            ('Organic Groceries & Produce', 189.20, 'Food & Dining', 'Trader Joes & Whole Foods'),
            ('Electric & Water Utility Bill', 142.80, 'Utilities & Bills', 'Power & city water'),
            ('Fiber High Speed Internet', 79.99, 'Utilities & Bills', 'Monthly 1Gbps fiber internet'),
            ('Fuel & Vehicle Gas', 65.00, 'Transportation', 'Gasoline refill'),
            ('Metro Commuter Pass', 90.00, 'Transportation', 'Subway monthly pass'),
            ('Dinner at Italian Restaurant', 115.40, 'Food & Dining', 'Weekend dinner with friends'),
            ('Netflix & Spotify Premium', 28.98, 'Subscriptions', 'Digital streaming services'),
            ('Cloud Server Hosting', 45.00, 'Subscriptions', 'AWS / Vercel hosting'),
            ('Concert Tickets', 140.00, 'Entertainment', 'Live music event'),
            ('Pharmacy & Vitamins', 55.30, 'Healthcare', 'Supplements and prescriptions'),
            ('Online Tech Books & Courses', 69.99, 'Education', 'Udemy React & Python courses'),
            ('New Office Ergonomic Chair', 420.00, 'Shopping', 'Desk upgrade'), # Spike anomaly
        ]

        for i in range(4, -1, -1):
            m_date = today - datetime.timedelta(days=i*30)
            for title, amt, cat_name, note in sample_expenses:
                c_id = cat_ids.get(cat_name)
                # Randomize day in month
                day_offset = random.randint(1, 28)
                exp_date = (m_date.replace(day=1) + datetime.timedelta(days=day_offset)).strftime('%Y-%m-%d')
                
                execute_query(
                    "INSERT INTO expenses (user_id, title, amount, category_id, date, notes) VALUES (%s, %s, %s, %s, %s, %s)",
                    (user_id, title, round(amt * random.uniform(0.9, 1.1), 2), c_id, exp_date, note),
                    commit=True
                )

    # Seed Budgets
    budget_count = execute_query("SELECT COUNT(*) as count FROM budgets WHERE user_id = %s", (user_id,), fetch_one=True)['count']
    if budget_count == 0:
        print("[Seed] Adding monthly budget limits...")
        budgets_to_seed = [
            ('Housing & Rent', 2000.00),
            ('Food & Dining', 700.00),
            ('Transportation', 300.00),
            ('Utilities & Bills', 250.00),
            ('Entertainment', 200.00),
            ('Shopping', 300.00),
            ('Subscriptions', 50.00),
        ]
        for cat_name, limit_amt in budgets_to_seed:
            c_id = cat_ids.get(cat_name)
            execute_query(
                "INSERT INTO budgets (user_id, category_id, monthly_limit, month, year) VALUES (%s, %s, %s, %s, %s)",
                (user_id, c_id, limit_amt, today.month, today.year),
                commit=True
            )

    # Seed Feedback
    feedback_count = execute_query("SELECT COUNT(*) as count FROM feedback", fetch_one=True)['count']
    if feedback_count == 0:
        print("[Seed] Adding sample user feedback...")
        execute_query(
            "INSERT INTO feedback (user_id, subject, message, rating, status) VALUES (%s, %s, %s, %s, %s)",
            (user_id, 'Amazing AI Insights feature!', 'The expense forecasting and anomaly alert saved me from overspending this month. Great job team!', 5, 'reviewed'),
            commit=True
        )
        execute_query(
            "INSERT INTO feedback (user_id, subject, message, rating, status) VALUES (%s, %s, %s, %s, %s)",
            (user_id, 'Request: Dark Mode Customization', 'I love the glassmorphism theme! Would be awesome to customize neon accent colors in profile settings.', 4, 'pending'),
            commit=True
        )

    print("[Seed] Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
