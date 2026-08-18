import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures

def predict_future_expenses(expenses_list, months_ahead=3):
    """
    Given a list of expense dicts (amount, date, category_name),
    group by month and use Linear/Polynomial Regression to forecast future months.
    """
    if not expenses_list:
        return {
            'forecast': [],
            'trend': 'stable',
            'projected_next_month': 0.0,
            'confidence': 'low',
            'historical_summary': []
        }

    df = pd.DataFrame(expenses_list)
    df['date'] = pd.to_datetime(df['date'])
    df['year_month'] = df['date'].dt.to_period('M')

    monthly_spending = df.groupby('year_month')['amount'].sum().reset_index()
    monthly_spending['month_index'] = np.arange(len(monthly_spending))

    if len(monthly_spending) < 2:
        # Fallback if only 1 month of data exists
        current_val = float(monthly_spending['amount'].iloc[0]) if len(monthly_spending) > 0 else 0.0
        return {
            'forecast': [
                {'period': 'Month +1', 'predicted_amount': round(current_val * 1.02, 2)},
                {'period': 'Month +2', 'predicted_amount': round(current_val * 1.04, 2)},
                {'period': 'Month +3', 'predicted_amount': round(current_val * 1.05, 2)}
            ],
            'trend': 'stable',
            'projected_next_month': round(current_val * 1.02, 2),
            'confidence': 'moderate (heuristic)',
            'historical_summary': monthly_spending.to_dict(orient='records')
        }

    X = monthly_spending[['month_index']].values
    y = monthly_spending['amount'].values

    # Fit Polynomial Linear Regression
    poly = PolynomialFeatures(degree=min(2, len(monthly_spending) - 1))
    X_poly = poly.fit_transform(X)

    model = LinearRegression()
    model.fit(X_poly, y)

    last_index = monthly_spending['month_index'].max()
    future_indices = np.array([[last_index + i] for i in range(1, months_ahead + 1)])
    future_poly = poly.transform(future_indices)
    predictions = model.predict(future_poly)

    # Ensure non-negative predictions
    predictions = np.maximum(predictions, 0.0)

    forecast_results = []
    for idx, pred in enumerate(predictions, 1):
        forecast_results.append({
            'period': f"Month +{idx}",
            'predicted_amount': round(float(pred), 2)
        })

    # Calculate trend
    slope = model.coef_[1] if len(model.coef_) > 1 else 0
    if slope > 50:
        trend = 'increasing'
    elif slope < -50:
        trend = 'decreasing'
    else:
        trend = 'stable'

    return {
        'forecast': forecast_results,
        'trend': trend,
        'projected_next_month': round(float(predictions[0]), 2),
        'confidence': 'high' if len(monthly_spending) >= 4 else 'moderate',
        'historical_summary': [
            {'period': str(row['year_month']), 'amount': round(float(row['amount']), 2)}
            for _, row in monthly_spending.iterrows()
        ]
    }
