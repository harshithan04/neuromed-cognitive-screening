import urllib.request, zipfile, os, sys

zip_url = "https://github.com/ollama/ollama/releases/download/v0.33.3/ollama-windows-amd64.zip"
target_dir = os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama")
os.makedirs(target_dir, exist_ok=True)
zip_dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "ollama-windows-amd64.zip")

print(f"Downloading standalone Ollama binary zip from {zip_url}...")
def reporthook(blocknum, blocksize, totalsize):
    readsofar = blocknum * blocksize
    if totalsize > 0:
        percent = readsofar * 1e2 / totalsize
        if blocknum % 1000 == 0:
            print(f"  Downloaded {readsofar // (1024*1024)}MB of {totalsize // (1024*1024)}MB ({percent:.1f}%)")

urllib.request.urlretrieve(zip_url, zip_dest, reporthook)
print(f"Download complete: {os.path.getsize(zip_dest)} bytes")

print(f"Extracting to {target_dir}...")
with zipfile.ZipFile(zip_dest, 'r') as zip_ref:
    zip_ref.extractall(target_dir)

print("Extracted successfully. Checking files in target directory:")
for root, dirs, files in os.walk(target_dir):
    for f in files:
        if f.endswith('.exe'):
            print("  Executable found:", os.path.join(root, f))
