def generate_financial_insights(total_income, total_expense, expenses_by_category, recent_expenses):
    """
    Generates intelligent financial recommendations based on user income, expenses,
    category ratios, and financial metrics (50/30/20 rule, savings rate).
    """
    total_income = float(total_income or 0.0)
    total_expense = float(total_expense or 0.0)
    net_savings = total_income - total_expense
    savings_rate = (net_savings / total_income * 100) if total_income > 0 else 0.0

    insights = []

    # 1. Savings Rate Metric & Advice
    if total_income == 0:
        insights.append({
            'type': 'warning',
            'icon': 'alert-circle',
            'title': 'No Income Recorded',
            'description': 'Add your monthly income entries to unlock personalized savings rates and AI budgeting insights.'
        })
    elif savings_rate < 0:
        insights.append({
            'type': 'danger',
            'icon': 'trending-down',
            'title': 'Deficit Alert: Spending Exceeds Income',
            'description': f"You are currently spending ${abs(net_savings):,.2f} more than you earn this month. Consider cutting non-essential subscriptions or entertainment."
        })
    elif savings_rate < 20:
        insights.append({
            'type': 'warning',
            'icon': 'alert-triangle',
            'title': f"Savings Rate is Low ({savings_rate:.1f}%)",
            'description': f"Financial advisors recommend saving at least 20% of your income. You are saving {savings_rate:.1f}%. Try automating transfers to savings."
        })
    else:
        insights.append({
            'type': 'success',
            'icon': 'shield-check',
            'title': f"Excellent Savings Rate ({savings_rate:.1f}%)",
            'description': f"Great job! You are saving ${net_savings:,.2f} this month ({savings_rate:.1f}% of income), well above the recommended 20% benchmark."
        })

    # 2. Highest Expense Category Analysis
    if expenses_by_category:
        sorted_cats = sorted(expenses_by_category, key=lambda x: x.get('amount', 0), reverse=True)
        top_cat = sorted_cats[0]
        top_cat_amount = float(top_cat.get('amount', 0))
        top_cat_name = top_cat.get('name', 'Uncategorized')
        
        pct_of_total = (top_cat_amount / total_expense * 100) if total_expense > 0 else 0
        if pct_of_total > 35:
            insights.append({
                'type': 'warning',
                'icon': 'pie-chart',
                'title': f"High Concentration in {top_cat_name}",
                'description': f"{top_cat_name} accounts for {pct_of_total:.1f}% (${top_cat_amount:,.2f}) of your total expenses. Look for opportunities to reduce costs in this area."
            })

    # 3. Micro-spending & Subscriptions check
    sub_cost = 0.0
    for exp in recent_expenses:
        cat_name = (exp.get('category_name') or '').lower()
        title = (exp.get('title') or '').lower()
        if 'subscription' in cat_name or 'netflix' in title or 'spotify' in title or 'gym' in title:
            sub_cost += float(exp.get('amount', 0))

    if sub_cost > 0:
        insights.append({
            'type': 'info',
            'icon': 'repeat',
            'title': f"Recurring Subscriptions Identified",
            'description': f"You spent approximately ${sub_cost:,.2f} on recurring subscriptions recently. Audit unused services to trim monthly bills."
        })

    # 4. Smart Financial Tips
    tips = [
        "Rule of 50/30/20: Allocate 50% of income to Needs, 30% to Wants, and 20% to Savings & Investments.",
        "Emergency Fund Goal: Aim to maintain 3-6 months of essential living expenses in a liquid high-yield savings account.",
        "24-Hour Rule: Wait 24 hours before making impulse purchases above $100 to evaluate true utility."
    ]

    return {
        'financial_health_score': min(100, max(10, int(savings_rate * 1.5 + 40))),
        'savings_rate': round(savings_rate, 1),
        'net_savings': round(net_savings, 2),
        'insights': insights,
        'smart_tips': tips
    }
