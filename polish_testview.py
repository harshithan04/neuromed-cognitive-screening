with open('src/components/TestView.jsx', 'r', encoding='utf-8') as f:
    tv = f.read()

tv = tv.replace("Continuous Performance Signal Detection d' (D2)", "Continuous Attention & Response Speed (D2)")
tv = tv.replace("borderBottom: '2px solid #09090B'", "borderBottom: '2px solid #2563EB'")
tv = tv.replace("background: '#F4F4F5', textAlign: 'left'", "background: '#EFF6FF', textAlign: 'left'")
tv = tv.replace("background: '#09090B'", "background: 'var(--primary-gradient)'")

with open('src/components/TestView.jsx', 'w', encoding='utf-8') as f:
    f.write(tv)

print('TestView.jsx polished.')
