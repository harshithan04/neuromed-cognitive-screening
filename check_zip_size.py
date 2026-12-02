import os
dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "ollama-windows-amd64.zip")
if os.path.exists(dest):
    print(f"Downloaded zip size: {os.path.getsize(dest) / (1024*1024):.2f} MB")
else:
    print("Zip file not found yet.")
