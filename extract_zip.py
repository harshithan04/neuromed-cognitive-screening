import zipfile, os

zip_dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "ollama-windows-amd64.zip")
target_dir = os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama")
os.makedirs(target_dir, exist_ok=True)

print(f"Extracting {zip_dest} ({os.path.getsize(zip_dest)} bytes) into {target_dir}...")
with zipfile.ZipFile(zip_dest, 'r') as z:
    z.extractall(target_dir)

print("Extraction complete! Listing contents:")
for item in os.listdir(target_dir):
    print(" ", item)
