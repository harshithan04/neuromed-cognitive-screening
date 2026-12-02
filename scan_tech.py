import os, re

files = [
    'src/components/HomeView.jsx',
    'src/components/DashboardView.jsx',
    'src/components/TestView.jsx',
    'src/components/AuthView.jsx',
    'src/components/ConsentView.jsx',
    'src/components/MedicalHistoryCollectorView.jsx'
]

keywords = [
    'Purpose &',
    'Python ML',
    'Python NLP',
    'Wav2Vec',
    '1D CNN',
    'DeBERTa',
    'Isolation Forest',
    'TCN (',
    'ViT (',
    'LLM (',
    'CPT-X',
    'decay patterns',
    'Signal Detection'
]

for file_path in files:
    if not os.path.exists(file_path):
        continue
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    for line_num, line in enumerate(lines, 1):
        for kw in keywords:
            if kw.lower() in line.lower() and not line.strip().startswith('//') and not line.strip().startswith('/*'):
                print(f"[{file_path}:{line_num}] ({kw}) => {line.strip()}")
