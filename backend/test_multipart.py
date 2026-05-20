import urllib.request
import urllib.error
import mimetypes
import uuid
import json

def upload_file(url, filepath):
    boundary = 'Boundary-' + uuid.uuid4().hex
    
    with open(filepath, 'rb') as f:
        file_content = f.read()
        
    filename = filepath.split('\\')[-1]
    
    # Construct multipart request body
    body = []
    body.append(f'--{boundary}'.encode('utf-8'))
    body.append(f'Content-Disposition: form-data; name="file"; filename="{filename}"'.encode('utf-8'))
    body.append(f'Content-Type: text/csv'.encode('utf-8'))
    body.append(b'')
    body.append(file_content)
    body.append(f'--{boundary}--'.encode('utf-8'))
    body.append(b'')
    
    body_bytes = b'\r\n'.join(body)
    
    headers = {
        'Content-Type': f'multipart/form-data; boundary={boundary}',
        'Content-Length': str(len(body_bytes))
    }
    
    req = urllib.request.Request(url, data=body_bytes, headers=headers, method='POST')
    
    try:
        with urllib.request.urlopen(req) as response:
            status = response.status
            resp_body = response.read().decode('utf-8')
            print("Status Code:", status)
            predictions = json.loads(resp_body)
            print("Successfully predicted! Number of rows:", len(predictions))
            print("Sample predicted customer:", predictions[0])
    except urllib.error.HTTPError as e:
        print("HTTP Error:", e.code)
        print("Response:", e.read().decode('utf-8'))
    except Exception as e:
        print("Failed:", str(e))

if __name__ == '__main__':
    upload_file("http://127.0.0.1:5000/predict", r"uploads\rfm_cleaned_data.csv")
