import sys, os, re

# ==========================================
# 1. Update HomeView.jsx
# ==========================================
home_path = 'src/components/HomeView.jsx'
if os.path.exists(home_path):
    with open(home_path, 'r', encoding='utf-8') as f:
        hv = f.read()

    hv = hv.replace('<span>Fusion Algorithm: <strong>{fusion.fusionAlgorithm || \'Multimodal Transformer Network\'}</strong></span>', '<span>Assessment Status: <strong>Complete</strong></span>')
    hv = hv.replace("background: '#F4F4F5'", "background: '#EFF6FF'")
    hv = hv.replace("color: '#09090B'", "color: '#0F172A'")
    hv = hv.replace("border: '1px solid #E4E4E7'", "border: '1px solid #DBEAFE'")
    hv = hv.replace("border: '1px solid #D4D4D8'", "border: '1px solid #BFDBFE'")
    hv = hv.replace("borderTop: '1px dashed #D4D4D8'", "borderTop: '1px dashed #BFDBFE'")
    hv = hv.replace("background: '#FAFAFA'", "background: '#F8FAFC'")

    with open(home_path, 'w', encoding='utf-8') as f:
        f.write(hv)
    print('HomeView.jsx updated.')

# ==========================================
# 2. Update DashboardView.jsx
# ==========================================
dash_path = 'src/components/DashboardView.jsx'
if os.path.exists(dash_path):
    with open(dash_path, 'r', encoding='utf-8') as f:
        dv = f.read()

    dv = dv.replace("borderBottom: activeTab === id ? '2.5px solid #09090B' : '2.5px solid transparent'", "borderBottom: activeTab === id ? '2.5px solid #2563EB' : '2.5px solid transparent'")
    dv = dv.replace("color: activeTab === id ? '#09090B' : 'var(--text-muted)'", "color: activeTab === id ? '#2563EB' : 'var(--text-muted)'")
    dv = dv.replace("🤖 Multimodal AI Fusion Predictions", "📊 Health & Cognitive Risk Profile")
    dv = dv.replace("background: '#09090B'", "background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #172554 100%)'")
    dv = dv.replace("border: '1px solid #27272A'", "border: '1px solid #3B82F6'")
    dv = dv.replace("{sd.moduleB.B1.algorithm || 'Analyzed'}", "Analyzed")
    dv = dv.replace("background: '#F4F4F5'", "background: '#EFF6FF'")
    dv = dv.replace("color: '#09090B'", "color: '#0F172A'")
    dv = dv.replace("border: '1px solid var(--border-color)'", "border: '1px solid var(--border-color)'")

    with open(dash_path, 'w', encoding='utf-8') as f:
        f.write(dv)
    print('DashboardView.jsx updated.')

# ==========================================
# 3. Update TestView.jsx
# ==========================================
test_path = 'src/components/TestView.jsx'
if os.path.exists(test_path):
    with open(test_path, 'r', encoding='utf-8') as f:
        tv = f.read()

    # Clean up broken Setup and Module A intro
    broken_regex = r'(<button\s+type="button"\s+onClick=\{\(\)\s*=>\s*setValidationError\(null\)\}[^>]*>[\s\S]*?<\/div>\s*\)\}\s*)([\s\S]*?)(<div style=\{\{\s*display:\s*\'flex\',\s*justifyContent:\s*\'space-between\',\s*alignItems:\s*\'center\',\s*marginBottom:\s*\'1\.25rem\',\s*borderBottom:\s*\'1px solid var\(--border-color\)\',\s*paddingBottom:\s*\'1rem\'\s*\}\}>)'
    
    clean_setup_moduleA = """          </button>
        </div>
      )}

      {/* PHASE 1: Assistance Setup */}
      {phase === 'setup' && (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                color: '#2563EB'
              }}
            >
              <HelpCircle size={26} />
            </div>

            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
              Test Setup &amp; Assistance
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.4rem' }}>
              Before starting your assessment, please let us know how you will be completing this test.
            </p>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', display: 'block', marginBottom: '1rem', textAlign: 'center' }}>
              Are you taking this test alone or with someone's assistance?
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
              <div
                onClick={() => setAssistanceMode('alone')}
                style={{
                  padding: '1.5rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: assistanceMode === 'alone' ? '2px solid #2563EB' : '1.5px solid var(--border-color)',
                  background: assistanceMode === 'alone' ? '#EFF6FF' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  boxShadow: assistanceMode === 'alone' ? '0 4px 14px rgba(37, 99, 235, 0.12)' : 'none'
                }}
              >
                {assistanceMode === 'alone' && (
                  <CheckCircle2 size={20} style={{ position: 'absolute', top: '12px', right: '12px', color: '#2563EB' }} />
                )}
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: assistanceMode === 'alone' ? 'var(--primary-gradient)' : '#EFF6FF', color: assistanceMode === 'alone' ? '#FFFFFF' : '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                  <User size={22} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>Taking Alone</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>I am taking this test independently on my own.</p>
              </div>

              <div
                onClick={() => setAssistanceMode('assisted')}
                style={{
                  padding: '1.5rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: assistanceMode === 'assisted' ? '2px solid #2563EB' : '1.5px solid var(--border-color)',
                  background: assistanceMode === 'assisted' ? '#EFF6FF' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  boxShadow: assistanceMode === 'assisted' ? '0 4px 14px rgba(37, 99, 235, 0.12)' : 'none'
                }}
              >
                {assistanceMode === 'assisted' && (
                  <CheckCircle2 size={20} style={{ position: 'absolute', top: '12px', right: '12px', color: '#2563EB' }} />
                )}
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: assistanceMode === 'assisted' ? 'var(--primary-gradient)' : '#EFF6FF', color: assistanceMode === 'assisted' ? '#FFFFFF' : '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                  <Users size={22} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>With Assistance</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>A caregiver, family member, or helper is present to assist.</p>
              </div>
            </div>
          </div>

          {assistanceMode === 'assisted' && (
            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label htmlFor="assistantName">Assistant's Name or Relationship (Optional)</label>
              <input
                id="assistantName"
                type="text"
                className="input-field"
                placeholder="e.g. Ananya Sharma (Caregiver / Daughter)"
                value={assistantName}
                onChange={(e) => setAssistantName(e.target.value)}
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' }}>
            {onBackToHome ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={onBackToHome}
                style={{ width: 'auto', padding: '0.75rem 1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <ArrowLeft size={16} /> Back to Home
              </button>
            ) : <div />}

            <button
              type="button"
              className="btn-primary"
              disabled={!assistanceMode}
              onClick={() => setPhase('moduleA_intro')}
              style={{ width: 'auto', padding: '0.75rem 2rem' }}
            >
              Continue to Module A <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: Module A Overview & Introduction */}
      {phase === 'moduleA_intro' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <div>
              <span className="badge badge-info" style={{ marginBottom: '0.4rem' }}>
                Module A of 4
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                MODULE A – Speech Assessment (≈ 1.5 Minutes)
              </h2>
            </div>

            <div className="badge badge-info" style={{ padding: '0.4rem 0.85rem' }}>
              {assistanceMode === 'alone' ? (
                <>
                  <User size={14} /> Taking Alone
                </>
              ) : (
                <>
                  <Users size={14} /> Assisted Mode {assistantName ? `(${assistantName})` : ''}
                </>
              )}
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', marginBottom: '1rem' }}>
              Sub-tests in Module A:
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div style={{ background: '#FFFFFF', border: '2px solid #2563EB', borderRadius: 'var(--radius-md)', padding: '1.25rem', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-info">Test A1</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}><Clock size={11} style={{ display: 'inline', marginRight: '2px' }} /> 30–40s</span>
                </div>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>Paragraph Reading</h5>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  Read a short paragraph aloud clearly into the microphone.
                </p>
              </div>

              <div style={{ background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-info">Test A2</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}><Clock size={11} style={{ display: 'inline', marginRight: '2px' }} /> 10s</span>
                </div>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>Sustained Vowel</h5>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  Take a deep breath and hold the sound "AHHH" steadily.
                </p>
              </div>

              <div style={{ background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-info">Test A3</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}><Clock size={11} style={{ display: 'inline', marginRight: '2px' }} /> 15s</span>
                </div>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>Rapid Speech</h5>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  Repeat dynamic syllables quickly and clearly.
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPhase('setup')}
              style={{ width: 'auto', padding: '0.75rem 1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <ArrowLeft size={16} /> Back to Setup
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={() => setPhase('testA1_reading')}
              style={{ width: 'auto', padding: '0.75rem 2rem' }}
            >
              Start Test A1 <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3: Test A1 - Paragraph Reading */}
      {phase === 'testA1_reading' && (
        <div>
          """

    # Remove Purpose boxes across Module B, C, D
    tv = re.sub(
        r'<div style=\{\{\s*background:\s*\'#FAFAFA\',\s*border:\s*\'1px solid var\(--border-color\)\',\s*borderRadius:\s*\'var\(--radius-md\)\',\s*padding:\s*\'1\.5rem\',\s*marginBottom:\s*\'1\.75rem\'\s*\}\}>\s*<h3[^>]*>[\s\S]*?Purpose &[^<]*<\/h3>\s*<p[^>]*>[\s\S]*?<\/p>\s*<\/div>',
        '',
        tv
    )

    # Clean sub-test descriptions
    tv = tv.replace(
        'Recording complete. Click "Submit Test A1" to run Python ML processing.',
        'Recording complete. Click "Submit Test A1" to continue.'
    )
    tv = tv.replace(
        'Python SciPy Perturbation Peak-Detection ML algorithm extracts <strong>Jitter</strong>, <strong>Shimmer</strong>, <strong>Voice Tremor</strong>, and <strong>Spectral HNR Stability</strong>.',
        'Take a deep breath and sustain the vowel sound "AHHH" at a steady pitch and normal loudness.'
    )
    tv = tv.replace(
        'This 30-second test uses Python Semantic Cluster ML algorithms to extract <strong>Executive Function</strong>, <strong>Semantic Fluency</strong>, <strong>Response Speed (Inter-word latency)</strong>, and <strong>Vocabulary Diversity</strong>.',
        'Name as many items as you can in the selected category before the timer runs out.'
    )
    tv = tv.replace(
        'Python NLP ML algorithms extract <strong>Grammar accuracy</strong>, <strong>Logical reasoning</strong>, and <strong>Language comprehension</strong>.',
        'Read the sentence prompt carefully and select the word that best completes the thought.'
    )
    tv = tv.replace(
        'Python NLP ML algorithm evaluates <strong>Sequential memory</strong>, <strong>Story comprehension</strong>, and <strong>Recall accuracy</strong>.',
        'Listen to or read the short story carefully, then recall the key details in order.'
    )
    tv = tv.replace(
        'Python Memory ML algorithms compare your initial recall with this delayed attempt to extract <strong>Delayed Memory</strong>, <strong>Long-term recall</strong>, and <strong>Forgetting decay patterns</strong>.',
        'Recall the original list of words you memorized earlier in the assessment.'
    )
    tv = tv.replace(
        'Python Temporal-Spatial Orientation ML algorithms extract <strong>Orientation accuracy</strong>, <strong>Situational awareness</strong>, and <strong>Response delay latency</strong>.',
        'Answer simple orientation questions regarding the current date, time, and location.'
    )
    tv = tv.replace(
        '<>Run Python ML Test C4 &amp; Synthesize Feature Vector <ArrowRight size={16} /></>',
        '<>Submit Test C4 &amp; Continue <ArrowRight size={16} /></>'
    )
    tv = tv.replace(
        'Python Continuous Performance (CPT-X) ML algorithms extract <strong>Sustained attention</strong>, <strong>Processing speed</strong>, <strong>Concentration</strong>, and <strong>Error rate</strong>.',
        'Letters will flash on the screen in sequence. Press the spacebar or tap the button whenever you see the target letter.'
    )
    tv = tv.replace('Continuous Attention Test (CPT-X)', 'Continuous Attention Test')
    tv = tv.replace(
        'Explain your action verbally into the microphone. Python NLP ML algorithms extract <strong>Social reasoning</strong>, <strong>Logical thinking</strong>, <strong>Behavioral response</strong>, and <strong>Language coherence</strong>.',
        'Read the scenario and speak your response into the microphone explaining what action you would take.'
    )

    # Badges cleanup: remove "(Python ML)"
    tv = tv.replace('(Python ML)', '')

    # Final report tables: Remove algorithm cells & headings cleanup
    tv = tv.replace("Module A – Speech Assessment (Multimodal Health Analysis)", "Module A – Speech Assessment")
    tv = tv.replace("Module B – Language Assessment (LightGBM Feature Fusion)", "Module B – Language Assessment")
    tv = tv.replace("Module C – Memory Assessment (CatBoost Feature Fusion)", "Module C – Memory Assessment")
    tv = tv.replace("Module D – Attention & Behaviour Assessment (Multimodal Health Analysis)", "Module D – Attention & Behaviour Assessment")

    # Remove the 10 algorithm <td> cells
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleA?.A1?.algorithm || 'Speech Acoustic Engine'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleA?.A2?.algorithm || '1D CNN'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleA?.A3?.algorithm || 'Speech Motor Speed Model'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleB?.B1?.algorithm || 'Language & Semantics Engine'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleB?.B2?.algorithm || 'Narrative Recall Model + XGBoost'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleB?.B3?.algorithm || 'DeBERTa'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleC?.C1?.algorithm || 'Transformer Encoder'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleC?.C2?.algorithm || 'Narrative Recall Model'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleC?.C3?.algorithm || 'Random Forest'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleC?.C4?.algorithm || 'Decision Tree'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleD?.D1?.algorithm || 'Isolation Forest'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleD?.D2?.algorithm || 'TCN (Temporal Conv Net)'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleD?.D3?.algorithm || 'ViT (Vision Transformer)'}</td>", "")
    tv = tv.replace("<td style={{ padding: '8px 12px', border: '1px solid #E4E4E7' }}>{sessionResults.moduleD?.D4?.algorithm || 'LLM (Llama 3 / GPT-style)'}</td>", "")

    # Final report header card styling
    tv = tv.replace(
        '<span className="badge badge-warning" style={{ background: \'#09090B\', color: \'#FFFFFF\' }}>🧠 Multimodal Transformer Fusion AI</span>',
        '<span className="badge badge-info" style={{ background: \'var(--primary-gradient)\', color: \'#FFFFFF\', boxShadow: \'0 2px 8px rgba(37,99,235,0.25)\' }}>✨ Assessment Summary</span>'
    )
    tv = tv.replace(
        '<div style={{ background: \'#09090B\', color: \'#FFFFFF\', borderRadius: \'12px\', padding: \'1.5rem\', border: \'1px solid #27272A\', marginBottom: \'2rem\' }}>',
        '<div style={{ background: \'linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #172554 100%)\', color: \'#FFFFFF\', borderRadius: \'16px\', padding: \'1.75rem\', border: \'1px solid #3B82F6\', boxShadow: \'0 12px 32px rgba(37, 99, 235, 0.15)\', marginBottom: \'2rem\' }}>'
    )
    tv = tv.replace(
        'Multimodal Transformer Predictive Risk Probabilities',
        'Predictive Health & Cognitive Risk Profile'
    )

    # Color updates for white/blue theme
    tv = tv.replace("color: '#09090B'", "color: '#0F172A'")
    tv = tv.replace("border: '1px solid #E4E4E7'", "border: '1px solid #DBEAFE'")
    tv = tv.replace("border: '2px solid #000000'", "border: '2px solid #2563EB'")
    tv = tv.replace("border: '2px solid #09090B'", "border: '2px solid #2563EB'")

    # Execute regex fix for the broken section
    match = re.search(r'<button\s+type="button"\s+onClick=\{\(\)\s*=>\s*setValidationError\(null\)\}[\s\S]*?\{phase === \'testA1_reading\' && \(', tv)
    if match:
        old_sec = match.group(0)
        new_sec = '<button type="button" onClick={() => setValidationError(null)} style={{ background: \'none\', border: \'none\', cursor: \'pointer\', color: \'#DC2626\', padding: \'0\', flexShrink: 0 }} aria-label="Dismiss error">\n            ✕\n' + clean_setup_moduleA
        tv = tv[:match.start()] + new_sec + tv[match.end() - len("{phase === 'testA1_reading' && ("):]

    with open(test_path, 'w', encoding='utf-8') as f:
        f.write(tv)
    print('TestView.jsx updated successfully.')
