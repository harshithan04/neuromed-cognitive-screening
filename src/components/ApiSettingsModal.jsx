import React, { useState, useEffect } from 'react';
import { Sparkles, Key, CheckCircle2, AlertCircle, Cpu, Zap, Shield, X, RefreshCw, ExternalLink } from 'lucide-react';

export default function ApiSettingsModal({ isOpen, onClose }) {
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');

  // Fetch current backend status
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/ai/status');
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (_) {}
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setSavedMsg('');
    }
  }, [isOpen]);

  const handleSaveKeys = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSavedMsg('');
    try {
      const res = await fetch('/api/ai/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gemini: geminiKey,
          openai: openaiKey,
          groq: groqKey
        })
      });
      const data = await res.json();
      setSavedMsg('✅ API keys updated & persisted successfully!');
      fetchStatus();
    } catch (err) {
      setSavedMsg('❌ Error saving keys: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        maxWidth: '560px',
        width: '100%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        border: '1px solid #E4E4E7',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #E4E4E7',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#FAFAFA'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#09090B', color: '#FFFFFF', borderRadius: '8px', padding: '6px', display: 'flex' }}>
              <Sparkles size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#09090B' }}>
                Cloud AI & Accuracy Settings
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#71717A' }}>
                Supercharge diagnostics with Google Gemini & OpenAI Whisper
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Live Active Engine Badges */}
        <div style={{ padding: '1.25rem 1.5rem', background: '#F4F4F5', borderBottom: '1px solid #E4E4E7', fontSize: '0.85rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#09090B', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Cpu size={15} /> Active Diagnostic Pipeline:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div style={{ background: '#FFFFFF', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #E4E4E7' }}>
              <span style={{ fontSize: '0.72rem', color: '#71717A', display: 'block' }}>Speech Transcription:</span>
              <strong style={{ color: status?.hasAnyCloudKey ? '#16A34A' : '#09090B', fontSize: '0.82rem' }}>
                {status?.activeSpeechEngine || 'Browser Web Speech'}
              </strong>
            </div>
            <div style={{ background: '#FFFFFF', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #E4E4E7' }}>
              <span style={{ fontSize: '0.72rem', color: '#71717A', display: 'block' }}>Clinical NLP Reasoner:</span>
              <strong style={{ color: status?.gemini || status?.openai ? '#16A34A' : '#09090B', fontSize: '0.82rem' }}>
                {status?.activeReasoner || 'Sentence-BERT / Local'}
              </strong>
            </div>
          </div>
        </div>

        {/* API Form */}
        <form onSubmit={handleSaveKeys} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Gemini Key */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', alignItems: 'center' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#09090B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Key size={14} style={{ color: '#2563EB' }} /> Google Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: '0.75rem', color: '#2563EB', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}
              >
                Get Free Gemini Key <ExternalLink size={11} />
              </a>
            </div>
            <input
              type="password"
              className="input-field"
              placeholder={status?.gemini ? "•••••••••••••••• (Key Active & Connected)" : "AIzaSy..."}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            />
            <span style={{ fontSize: '0.75rem', color: '#71717A', display: 'block', marginTop: '3px' }}>
              Used for clinical semantic reasoning, anomia detection, and board-certified neurologist diagnosis.
            </span>
          </div>

          {/* OpenAI Key */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', alignItems: 'center' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#09090B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Key size={14} style={{ color: '#16A34A' }} /> OpenAI API Key (Whisper / GPT-4o)
              </label>
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: '0.75rem', color: '#16A34A', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}
              >
                Get OpenAI Key <ExternalLink size={11} />
              </a>
            </div>
            <input
              type="password"
              className="input-field"
              placeholder={status?.openai ? "•••••••••••••••• (Key Active & Connected)" : "sk-proj-..."}
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            />
            <span style={{ fontSize: '0.75rem', color: '#71717A', display: 'block', marginTop: '3px' }}>
              Enables Whisper v3 transcription with millisecond word timestamps and micro-pause calculations.
            </span>
          </div>

          {/* Groq Key (Optional) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', alignItems: 'center' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#09090B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Zap size={14} style={{ color: '#D97706' }} /> Groq API Key (Ultra-Fast Free Whisper)
              </label>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: '0.75rem', color: '#D97706', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}
              >
                Get Free Groq Key <ExternalLink size={11} />
              </a>
            </div>
            <input
              type="password"
              className="input-field"
              placeholder={status?.groq ? "•••••••••••••••• (Key Active & Connected)" : "gsk_..."}
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              style={{ fontSize: '0.85rem' }}
            />
          </div>

          {savedMsg && (
            <div style={{
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              background: savedMsg.startsWith('✅') ? '#F0FDF4' : '#FEF2F2',
              border: `1px solid ${savedMsg.startsWith('✅') ? '#BBF7D0' : '#FCA5A5'}`,
              fontSize: '0.82rem',
              color: savedMsg.startsWith('✅') ? '#166534' : '#991B1B',
              fontWeight: 600
            }}>
              {savedMsg}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              style={{ width: 'auto', padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}
            >
              Close
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: 'auto', padding: '0.6rem 1.5rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              {loading ? <RefreshCw size={14} className="spin" /> : <Shield size={14} />} Save & Connect AI
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
