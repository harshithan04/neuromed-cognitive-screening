import os

installer = os.path.join(os.environ.get("TEMP", "C:\\temp"), "OllamaSetup.exe")
with open(installer, "rb") as f:
    header = f.read(1024)

print("Header bytes (first 64):", header[:64])
if b"Inno Setup" in header or b"Inno" in header:
    print("Detected: Inno Setup")
elif b"Nullsoft" in header or b"NSIS" in header:
    print("Detected: NSIS (Nullsoft)")
else:
    print("Searching for strings...")
    f.seek(0)
    data = f.read(500000)
    if b"Inno Setup" in data:
        print("Found Inno Setup signature")
    elif b"Nullsoft" in data:
        print("Found Nullsoft / NSIS signature")
    elif b"7z" in data[:1000]:
        print("Found 7z SFX signature")
    else:
        print("Other SFX / PE binary")
