import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

def detect_unusual_spending(expenses_list):
    """
    Analyzes transactions using Isolation Forest & Z-Score anomaly detection
    to return unusual transaction entries with severity score & rationale.
    """
    if not expenses_list or len(expenses_list) < 3:
        # Fallback Z-score check or empty if data is too small
        anomalies = []
        for exp in expenses_list:
            if float(exp.get('amount', 0)) > 500: # Heuristic threshold if small data
                exp_copy = dict(exp)
                exp_copy['anomaly_score'] = 0.85
                exp_copy['reason'] = 'High transaction amount compared to typical transactions.'
                anomalies.append(exp_copy)
        return anomalies

    df = pd.DataFrame(expenses_list)
    df['amount_num'] = df['amount'].astype(float)

    # Calculate statistics
    mean_val = df['amount_num'].mean()
    std_val = df['amount_num'].std() if df['amount_num'].std() > 0 else 1.0

    # Fit Isolation Forest
    clf = IsolationForest(contamination=0.15, random_state=42)
    df['anomaly_code'] = clf.fit_predict(df[['amount_num']])
    
    # Calculate Z-score
    df['z_score'] = (df['amount_num'] - mean_val) / std_val

    # Anomaly condition: IsolationForest flags as -1 OR Z-score > 2.0
    anomalous_df = df[(df['anomaly_code'] == -1) | (df['z_score'] > 2.0)].copy()

    anomalies = []
    for _, row in anomalous_df.iterrows():
        z = row['z_score']
        amount = row['amount_num']
        
        reason = f"Expense of ${amount:,.2f} is significantly higher than your average expense (${mean_val:,.2f})."
        if z > 3.0:
            reason = f"Extreme spending spike of ${amount:,.2f}! This is over 3x standard deviations above your norm."

        anomalies.append({
            'id': int(row['id']),
            'title': row['title'],
            'amount': round(amount, 2),
            'date': str(row['date']),
            'category_name': row.get('category_name', 'General'),
            'anomaly_score': round(min(1.0, max(0.5, abs(z) / 3.0)), 2),
            'reason': reason
        })

    # Sort by anomaly score descending
    anomalies.sort(key=lambda x: x['anomaly_score'], reverse=True)
    return anomalies
