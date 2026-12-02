with open('src/components/ConsentView.jsx', 'r', encoding='utf-8') as f:
    cv = f.read()

cv = cv.replace("background: 'rgba(6,182,212,0.15)', borderRadius: '16px', color: '#06B6D4'", "background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '14px', color: '#2563EB'")

with open('src/components/ConsentView.jsx', 'w', encoding='utf-8') as f:
    f.write(cv)

with open('src/components/MedicalHistoryCollectorView.jsx', 'r', encoding='utf-8') as f:
    mv = f.read()

mv = mv.replace("background: 'rgba(16,185,129,0.15)', borderRadius: '16px', color: '#10B981'", "background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '14px', color: '#2563EB'")
mv = mv.replace("color: '#60A5FA'", "color: '#2563EB'")

with open('src/components/MedicalHistoryCollectorView.jsx', 'w', encoding='utf-8') as f:
    f.write(mv)

print('ConsentView and MedicalHistoryCollectorView updated.')
