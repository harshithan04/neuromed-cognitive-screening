import urllib.request

try:
    with urllib.request.urlopen("http://localhost:5000/api/health", timeout=3) as resp:
        print("Backend health status:", resp.status, resp.read().decode('utf-8'))
except Exception as e:
    print("Backend check:", e)

try:
    with urllib.request.urlopen("http://localhost:5173", timeout=3) as resp:
        print("Frontend Vite status:", resp.status)
except Exception as e:
    print("Frontend check:", e)
