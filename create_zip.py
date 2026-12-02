import os, zipfile

zip_path = r"C:\Users\harsh\Downloads\neuro_ready_to_run.zip"
src_dir = r"C:\Users\harsh\.gemini\antigravity\scratch\neuro\neuro"

if os.path.exists(os.path.dirname(zip_path)):
    print(f"Creating updated zip at {zip_path}...")
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(src_dir):
            # Skip node_modules and .git in zip for small file size
            if 'node_modules' in root or '.git' in root or 'dist' in root:
                continue
            for file in files:
                abs_path = os.path.join(root, file)
                rel_path = os.path.relpath(abs_path, src_dir)
                zipf.write(abs_path, rel_path)
    print("Zip created successfully.")
