with open('src/components/TestView.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

target = """      {/* PHASE 3: Test A1 - Paragraph Reading */}
      {phase === 'testA1_reading' && (
        <div>
          {phase === 'testA1_reading' && ("""

replacement = """      {/* PHASE 3: Test A1 - Paragraph Reading */}
      {phase === 'testA1_reading' && ("""

if target in text:
    text = text.replace(target, replacement)
    print("Found and replaced target cleanly.")
else:
    print("Target not found with exact match, using regex...")
    import re
    text = re.sub(r"\{\s*phase === 'testA1_reading' && \(\s*<div>\s*\{phase === 'testA1_reading' && \(", "{phase === 'testA1_reading' && (", text)

with open('src/components/TestView.jsx', 'w', encoding='utf-8') as f:
    f.write(text)
