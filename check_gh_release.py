import urllib.request, json

req = urllib.request.Request("https://api.github.com/repos/ollama/ollama/releases/latest", headers={"User-Agent": "Python-urllib"})
try:
    with urllib.request.urlopen(req, timeout=5) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        print("Release tag:", data.get("tag_name"))
        assets = [a["name"] for a in data.get("assets", [])]
        print("Assets:", assets)
        for a in data.get("assets", []):
            if "windows" in a["name"].lower() or "zip" in a["name"].lower():
                print("  Download url:", a["name"], "->", a["browser_download_url"])
except Exception as e:
    print("GitHub API check:", e)
