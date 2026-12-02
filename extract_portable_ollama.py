import zipfile, os

zip_dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "ollama-windows-amd64.zip")
target_dir = os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama")
os.makedirs(target_dir, exist_ok=True)

print(f"Extracting {zip_dest} ({os.path.getsize(zip_dest)} bytes) into {target_dir}...")
with zipfile.ZipFile(zip_dest, 'r') as z:
    z.extractall(target_dir)

print("Extraction complete! Listing contents in target directory:")
for root, dirs, files in os.walk(target_dir):
    for f in files:
        if f.endswith('.exe'):
            print("  Executable found:", os.path.join(root, f))
