import os
target_dir = os.path.expandvars(r"%LOCALAPPDATA%\Programs\Ollama")
found = []
for root, dirs, files in os.walk(target_dir):
    for f in files:
        if f.endswith('.exe'):
            found.append(os.path.join(root, f))
print("Found executables in Ollama directory:", found)
