import urllib.request, os, sys

url = "https://ollama.com/download/OllamaSetup.exe"
dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "OllamaSetup.exe")

print(f"Downloading Ollama installer from {url} to {dest}...")

def reporthook(blocknum, blocksize, totalsize):
    readsofar = blocknum * blocksize
    if totalsize > 0:
        percent = readsofar * 1e2 / totalsize
        if blocknum % 500 == 0:
            print(f"Downloaded {readsofar // (1024*1024)}MB of {totalsize // (1024*1024)}MB ({percent:.1f}%)")

urllib.request.urlretrieve(url, dest, reporthook)
print(f"Download complete: {dest}, size: {os.path.getsize(dest)} bytes")
