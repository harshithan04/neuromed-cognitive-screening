import os, shutil

src = r"C:\Users\harsh\.gemini\antigravity\scratch\neuro\neuro"
destinations = [
    r"C:\Users\harsh\Desktop\NeuroMed",
    r"C:\Users\harsh\OneDrive\Desktop\neuro\neuro"
]

files_to_sync = [
    "src/index.css",
    "src/components/HomeView.jsx",
    "src/components/DashboardView.jsx",
    "src/components/TestView.jsx",
    "src/components/AuthView.jsx",
    "src/components/ConsentView.jsx",
    "src/components/MedicalHistoryCollectorView.jsx",
    "server/server.js"
]

for dest in destinations:
    if os.path.exists(dest):
        print(f"Syncing to {dest}...")
        for f in files_to_sync:
            src_f = os.path.join(src, f)
            dest_f = os.path.join(dest, f)
            if os.path.exists(src_f):
                os.makedirs(os.path.dirname(dest_f), exist_ok=True)
                shutil.copy2(src_f, dest_f)
                print(f"  Copied {f}")
    else:
        print(f"Destination not found: {dest}")
