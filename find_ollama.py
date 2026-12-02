import os, sys, glob

paths_to_check = [
    os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama\ollama.exe"),
    os.path.expandvars(r"%LOCALAPPDATA%\Ollama\ollama.exe"),
    os.path.expandvars(r"%ProgramFiles%\Ollama\ollama.exe"),
    os.path.expandvars(r"%ProgramFiles(x86)%\Ollama\ollama.exe"),
    os.path.expandvars(r"%USERPROFILE%\AppData\Local\Programs\Ollama\ollama.exe"),
]

found = []
for p in paths_to_check:
    if os.path.exists(p):
        found.append(p)

print("Direct checks:", found)

# Search LocalAppData
base = os.path.expandvars(r"%LOCALAPPDATA%")
for root, dirs, files in os.walk(base):
    if "ollama.exe" in files:
        full = os.path.join(root, "ollama.exe")
        print("Found in walk:", full)
        found.append(full)
    # Don't recurse too deep into node_modules or cache
    if "node_modules" in root or "Cache" in root or "temp" in root.lower():
        dirs.clear()
