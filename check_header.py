import os
zip_dest = os.path.join(os.environ.get("TEMP", "C:\\temp"), "ollama-windows-amd64.zip")
with open(zip_dest, "rb") as f:
    header = f.read(256)
print("File header (first 256 bytes):", header[:128])
