import os
dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "OllamaSetup.exe")
if os.path.exists(dest):
    size_mb = os.path.getsize(dest) / (1024 * 1024)
    print(f"Installer found at {dest}: {size_mb:.2f} MB")
else:
    print(f"Installer not found at {dest}")
