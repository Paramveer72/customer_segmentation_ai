import json
import urllib.request
import urllib.error
import pandas as pd

df = pd.read_csv(r'c:\Users\Hp\OneDrive\Desktop\Customer Segmentation\uploads\rfm_cleaned_data.csv')
print("Total rows in CSV:", len(df))

# Convert to list of dicts
data = df.to_dict(orient='records')

print("Sending POST request to http://127.0.0.1:5000/predict...")
req = urllib.request.Request(
    "http://127.0.0.1:5000/predict",
    data=json.dumps(data).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)

try:
    with urllib.request.urlopen(req) as response:
        status = response.status
        body = response.read().decode('utf-8')
        print("Status Code:", status)
        res_json = json.loads(body)
        print("Successfully received response! Number of predicted records:", len(res_json))
        print("Sample record:", res_json[0])
except urllib.error.HTTPError as e:
    print("HTTP Error Status:", e.code)
    print("Response text:", e.read().decode('utf-8'))
except Exception as e:
    print("Connection failed:", str(e))
