with open(r'frontend\static\script.js', 'r', encoding='utf-8') as f:
    for idx, line in enumerate(f, 1):
        if 'hidden' in line or 'auth' in line or 'logout' in line or 'login' in line:
            print(f"{idx}: {line.strip()}")
