import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

print("Loading models...")
try:
    kmeans_model = joblib.load(os.path.join(BASE_DIR, 'models', 'kmeans_model.pkl'))
    scaler = joblib.load(os.path.join(BASE_DIR, 'models', 'scaler.pkl'))
    clv_model = joblib.load(os.path.join(BASE_DIR, 'models', 'clv_model.pkl'))
    churn_model = joblib.load(os.path.join(BASE_DIR, 'models', 'churn_model.pkl'))
    print("All models loaded successfully!")
except Exception as e:
    print("Error loading models:", str(e))
    exit(1)

# Dummy test data (Recency, Frequency, Monetary)
data = {
    'Recency': [10, 50, 100],
    'Frequency': [5, 2, 1],
    'Monetary': [1000, 200, 50],
    'Quantity': [25, 10, 5],
    'UnitPrice': [40, 20, 10]
}
df = pd.DataFrame(data)

try:
    X_rfm = df[['Recency', 'Frequency', 'Monetary']].copy()
    X_rfm_scaled = scaler.transform(X_rfm)
    
    df['Cluster'] = kmeans_model.predict(X_rfm_scaled).tolist()
    df['Predicted_CLV'] = clv_model.predict(X_rfm).tolist()
    df['Churn'] = churn_model.predict(X_rfm).tolist()
    print("Predictions run successfully:")
    print(df)
except Exception as e:
    print("Error during prediction:", str(e))
