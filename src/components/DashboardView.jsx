import React, { useEffect, useState } from 'react';
import {
  Heart, Activity, ShieldCheck, Pill, AlertTriangle,
  FileSpreadsheet, Printer, Edit3, CheckCircle, FileText,
  User, Clock, Trash2, ChevronDown, ChevronUp, ClipboardList, Brain
} from 'lucide-react';

export default function DashboardView({ user, onEditProfile }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  const [sessions, setSessions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [expandedSession, setExpandedSession] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const token = localStorage.getItem('neuro_token');

  const fetchProfileData = async () => {
    try {
      const res = await fetch('/api/patient/profile', { headers: { 'Authorization': `Bearer ${token}` } });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to load profile');
      setData(result);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true); setHistoryError('');
    try {
      const res = await fetch('/api/test-sessions', { headers: { 'Authorization': `Bearer ${token}` } });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Test session endpoint returned non-JSON response. Please ensure backend server is active.');
      }
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to load history');
      setSessions(result.sessions || []);
    } catch (err) { setHistoryError(err.message); }
    finally { setHistoryLoading(false); }
  };

  useEffect(() => { fetchProfileData(); }, []);
  useEffect(() => { if (activeTab === 'history') fetchHistory(); }, [activeTab]);

  const handleDeleteSession = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/test-sessions/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      if (!res.ok) throw new Error('Delete failed');
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setConfirmDeleteId(null);
    } catch (_) { alert('Failed to delete session. Please try again.'); }
    finally { setDeletingId(null); }
  };

  const calculateBMI = (h, w) => {
    if (!h || !w) return 'N/A';
    return (w / ((h / 100) ** 2)).toFixed(1);
  };

  if (loading) return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
      <Activity size={36} className="brand-icon" style={{ animation: 'spin 2s linear infinite' }} />
      <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Retrieving Patient Profile &amp; Records...</p>
    </div>
  );

  if (error || !data) return (
    <div className="glass-card">
      <div className="error-banner"><AlertTriangle size={18} /><span>{error || 'Unable to load profile data'}</span></div>
    </div>
  );

  const { profile, history, consent } = data;
  const bmiVal = calculateBMI(profile?.height_cm, profile?.weight_kg);

  const tabStyle = (id) => ({
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.7rem 1.4rem', background: 'none', border: 'none',
    borderBottom: activeTab === id ? '2.5px solid #2563EB' : '2.5px solid transparent',
    marginBottom: '-2px', fontWeight: activeTab === id ? 700 : 500,
    color: activeTab === id ? '#2563EB' : 'var(--text-muted)',
    cursor: 'pointer', fontSize: '0.925rem', transition: 'all 0.15s ease'
  });

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>
            <CheckCircle size={14} /> Profile &amp; Consent Verified
          </span>
          <h1 className="patient-title">Patient Portal: <span>{user.full_name}</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Patient ID: #NEURO-{user.id.toString().padStart(5, '0')} | Registered: {new Date(user.created_at || Date.now()).toLocaleDateString()}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={onEditProfile} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Edit3 size={16} /> Update Profile
          </button>
          <button className="btn-primary" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Printer size={16} /> Print / Export Record
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: 0, marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)' }}>
        <button type="button" onClick={() => setActiveTab('profile')} style={tabStyle('profile')}>
          <User size={16} /> Medical Profile
        </button>
        <button type="button" onClick={() => setActiveTab('history')} style={tabStyle('history')}>
          <Brain size={16} /> Test History
        </button>
      </div>

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <div>
          <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
            <div className="metric-card">
              <div className="metric-icon"><Heart size={22} /></div>
              <div className="metric-data">
                <div className="value">{profile?.blood_type || 'Unspecified'}</div>
                <div className="label">Blood Group Type</div>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon"><Activity size={22} /></div>
              <div className="metric-data">
                <div className="value">{bmiVal} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>kg/m²</span></div>
                <div className="label">Calculated BMI ({profile?.height_cm}cm / {profile?.weight_kg}kg)</div>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon"><ShieldCheck size={22} /></div>
              <div className="metric-data">
                <div className="value" style={{ fontSize: '1rem' }}>HIPAA Agreed</div>
                <div className="label">Signed by {consent?.signature_name || user.full_name}</div>
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0F172A' }}>
                <User size={20} /> Personal &amp; Emergency Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.925rem' }}>
                {[['Date of Birth', profile?.dob], ['Gender', profile?.gender], ['Emergency Contact', profile?.emergency_contact_name], ['Emergency Phone', profile?.emergency_contact_phone], ['Attending Physician', profile?.primary_physician || 'General Referral']].map(([label, value], i, arr) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: i < arr.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: i < arr.length - 1 ? '0.5rem' : 0 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
                    <span style={{ fontWeight: 600 }}>{value || 'Not provided'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0F172A' }}>
                <FileText size={20} /> Consent &amp; Database Record
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.925rem' }}>
                {[['HIPAA Agreement', <span className="badge badge-success">Active Authorized</span>], ['Digital Signature', <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{consent?.signature_name}</span>], ['Agreement Timestamp', <span style={{ fontWeight: 600 }}>{new Date(consent?.agreed_at || Date.now()).toLocaleString()}</span>], ['Database Engine', <span style={{ fontWeight: 600 }}>SQLite 3 (medical_portal.db)</span>]].map(([label, val], i, arr) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: i < arr.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: i < arr.length - 1 ? '0.5rem' : 0 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{label}:</span>{val}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem', color: '#0F172A' }}>Detailed Medical History Breakdown</h3>
            <div className="grid-2">
              {[
                { title: <><Activity size={18} /> Chronic Conditions</>, items: history?.chronic_conditions, empty: 'No chronic conditions reported.' },
                { title: <><AlertTriangle size={18} /> Known Allergies</>, items: history?.allergies, empty: 'No drug/food allergies reported.' }
              ].map((section, i) => (
                <div key={i} style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{section.title}</h4>
                  {section.items?.length > 0 ? (
                    <div className="tag-grid">{section.items.map((c, j) => <span key={j} className="tag-chip selected">{c}</span>)}</div>
                  ) : <span style={{ color: 'var(--text-subtle)', fontSize: '0.875rem' }}>{section.empty}</span>}
                </div>
              ))}

              <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Pill size={18} /> Active Medications</h4>
                {history?.current_medications?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {history.current_medications.map((m, i) => (
                      <div key={i} style={{ fontSize: '0.875rem', background: '#FFFFFF', padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <strong>{m.name}</strong> — <span style={{ color: 'var(--text-muted)' }}>{m.dosage}</span>
                      </div>
                    ))}
                  </div>
                ) : <span style={{ color: 'var(--text-subtle)', fontSize: '0.875rem' }}>No active prescriptions reported.</span>}
              </div>

              <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><FileSpreadsheet size={18} /> Lifestyle Factors</h4>
                <div style={{ fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div><strong style={{ color: 'var(--text-muted)' }}>Smoking / Tobacco:</strong>{' '}{history?.lifestyle_factors?.smoking || 'N/A'}</div>
                  <div><strong style={{ color: 'var(--text-muted)' }}>Alcohol Use:</strong>{' '}{history?.lifestyle_factors?.alcohol || 'N/A'}</div>
                  <div><strong style={{ color: 'var(--text-muted)' }}>Exercise Frequency:</strong>{' '}{history?.lifestyle_factors?.exercise || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.25rem' }}>Neurological Test History</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>All completed assessments saved to your profile. Expand each session for details or delete it permanently.</p>
            </div>
            <button type="button" className="btn-secondary" onClick={fetchHistory} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
              <Activity size={14} /> Refresh
            </button>
          </div>

          {historyLoading && (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
              <Activity size={28} className="brand-icon" style={{ animation: 'spin 2s linear infinite' }} />
              <p style={{ marginTop: '0.75rem', color: 'var(--text-muted)' }}>Loading test history...</p>
            </div>
          )}

          {historyError && <div className="error-banner" style={{ marginBottom: '1rem' }}><AlertTriangle size={16} /> {historyError}</div>}

          {!historyLoading && !historyError && sessions.length === 0 && (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
              <ClipboardList size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.4rem' }}>No Test Sessions Yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '360px', margin: '0 auto' }}>
                Complete a neurological assessment from the Test page and it will automatically appear here.
              </p>
            </div>
          )}

          {!historyLoading && sessions.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {sessions.map((session) => {
                const isExpanded = expandedSession === session.id;
                const isConfirming = confirmDeleteId === session.id;
                const isDeleting = deletingId === session.id;
                const modules = session.summary?.modulesCompleted || [];
                const sd = session.session_data || {};
                const moduleLabels = {
                  moduleA: '🗣️ Speech',
                  moduleB: '🧠 Language',
                  moduleC: '💭 Memory',
                  moduleD: '⚡ Attention',
                  moduleE: '🌀 Motor',
                  moduleF: '👁️ Oculomotor'
                };

                return (
                  <div key={session.id} className="glass-card" style={{ padding: '1.25rem 1.5rem', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                          <Brain size={18} style={{ color: '#0F172A', flexShrink: 0 }} />
                          <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>{session.session_label}</span>
                          {session.summary?.overallRisk && <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>{session.summary.overallRisk}</span>}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.825rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={12} /> {new Date(session.completed_at).toLocaleString()}</span>
                          {session.summary?.language && <span>Language: <strong>{session.summary.language.toUpperCase()}</strong></span>}
                          {session.summary?.ageGroup && <span>Age group: <strong>{session.summary.ageGroup}</strong></span>}
                          {modules.length > 0 && <span>Modules completed: <strong>{modules.length}</strong></span>}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
                        <button type="button" onClick={() => setExpandedSession(isExpanded ? null : session.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: '#EFF6FF', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.4rem 0.75rem', cursor: 'pointer', fontSize: '0.825rem', fontWeight: 600, color: '#0F172A' }}>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {isExpanded ? 'Collapse' : 'View Details'}
                        </button>
                        {isConfirming ? (
                          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: '#DC2626', fontWeight: 600 }}>Delete?</span>
                            <button type="button" disabled={isDeleting} onClick={() => handleDeleteSession(session.id)}
                              style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.35rem 0.65rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>
                              {isDeleting ? '...' : 'Yes, Delete'}
                            </button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)}
                              style={{ background: '#EFF6FF', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.35rem 0.65rem', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#0F172A' }}>
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(session.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '6px', padding: '0.4rem 0.75rem', cursor: 'pointer', fontSize: '0.825rem', fontWeight: 600, color: '#DC2626' }}>
                            <Trash2 size={13} /> Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {!isExpanded && modules.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.85rem' }}>
                        {['moduleA', 'moduleB', 'moduleC', 'moduleD'].filter(m => modules.includes(m)).map((m) => (
                          <span key={m} style={{ fontSize: '0.78rem', fontWeight: 700, background: '#EFF6FF', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '0.2rem 0.65rem', color: '#0F172A' }}>
                            {moduleLabels[m] || m} ✓
                          </span>
                        ))}
                      </div>
                    )}

                    {isExpanded && (
                      <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                        <div className="grid-2" style={{ gap: '0.85rem' }}>
                          {(sd.diseaseFusion || sd.multimodalTransformer) && (
                            <div style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #172554 100%)', color: '#FFFFFF', border: '1px solid #3B82F6', borderRadius: '8px', padding: '1rem', gridColumn: '1 / -1' }}>
                              <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '0.6rem', color: '#4ADE80' }}>📊 Health & Cognitive Risk Profile</h4>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem', fontSize: '0.8rem' }}>
                                <div>
                                  <span style={{ color: '#A1A1AA', display: 'block' }}>Normal Profile</span>
                                  <strong>{(sd.diseaseFusion || sd.multimodalTransformer)?.predictiveProbabilities?.normalCognitiveProfile || 'N/A'}</strong>
                                </div>
                                <div>
                                  <span style={{ color: '#A1A1AA', display: 'block' }}>FTD Risk</span>
                                  <strong>{(sd.diseaseFusion || sd.multimodalTransformer)?.predictiveProbabilities?.frontotemporalDementia || 'N/A'}</strong>
                                </div>
                                <div>
                                  <span style={{ color: '#A1A1AA', display: 'block' }}>LBD Risk</span>
                                  <strong>{(sd.diseaseFusion || sd.multimodalTransformer)?.predictiveProbabilities?.lewyBodyDementia || 'N/A'}</strong>
                                </div>
                                <div>
                                  <span style={{ color: '#A1A1AA', display: 'block' }}>AD Risk</span>
                                  <strong>{(sd.diseaseFusion || sd.multimodalTransformer)?.predictiveProbabilities?.alzheimersDisease || 'N/A'}</strong>
                                </div>
                                <div>
                                  <span style={{ color: '#A1A1AA', display: 'block' }}>PD Risk</span>
                                  <strong>{(sd.diseaseFusion || sd.multimodalTransformer)?.predictiveProbabilities?.parkinsonsDisease || 'N/A'}</strong>
                                </div>
                              </div>
                            </div>
                          )}
                          {sd.moduleA && (
                            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem' }}>
                              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.6rem', color: '#0F172A' }}>🗣️ Module A — Speech</h4>
                              <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', margin: 0 }}>
                                {sd.moduleA.A1 && <li>A1 Paragraph: {sd.moduleA.A1.fluencyRating || 'Analyzed'}</li>}
                                {sd.moduleA.A2 && <li>A2 Vowel Tremor: {sd.moduleA.A2.tremorScore || 'Analyzed'}</li>}
                                {sd.moduleA.A3 && <li>A3 PA-TA-KA: {sd.moduleA.A3.articulationScore || 'Analyzed'}</li>}
                                {sd.moduleA.speechFeatureVector?.parkinsonSpeechRisk && <li style={{ fontWeight: 700, color: '#0F172A' }}>Risk: {sd.moduleA.speechFeatureVector.parkinsonSpeechRisk}</li>}
                              </ul>
                            </div>
                          )}
                          {sd.moduleB && (
                            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem' }}>
                              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.6rem', color: '#0F172A' }}>🧠 Module B — Language</h4>
                              <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', margin: 0 }}>
                                {sd.moduleB.B1 && <li>B1 Picture Desc: Analyzed</li>}
                                {sd.moduleB.B2 && <li>B2 Category: {sd.moduleB.B2.semanticFluencyScore || 'Analyzed'}</li>}
                                {sd.moduleB.B3 && <li>B3 Completion: {sd.moduleB.B3.grammarScore || 'Analyzed'}</li>}
                              </ul>
                            </div>
                          )}
                          {sd.moduleC && (
                            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem' }}>
                              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.6rem', color: '#0F172A' }}>💭 Module C — Memory</h4>
                              <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', margin: 0 }}>
                                {sd.moduleC.C1 && <li>C1 Immediate Recall: {sd.moduleC.C1.recallAccuracy || 'Analyzed'}</li>}
                                {sd.moduleC.C2 && <li>C2 Story Recall: {sd.moduleC.C2.recallSimilarity || 'Analyzed'}</li>}
                                {sd.moduleC.C3 && <li>C3 Delayed Recall: {sd.moduleC.C3.memoryRetentionScore || 'Analyzed'}</li>}
                                {sd.moduleC.C4 && <li>C4 Orientation: Analyzed</li>}
                              </ul>
                            </div>
                          )}
                          {sd.moduleD && (
                            <div style={{ background: '#FAFAFA', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem' }}>
                              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.6rem', color: '#0F172A' }}>⚡ Module D — Attention</h4>
                              <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', margin: 0 }}>
                                {sd.moduleD.D1 && <li>D1 Reaction Time: {sd.moduleD.D1.avgReactionTime || 'Analyzed'}</li>}
                                {sd.moduleD.D2 && <li>D2 Attention: {sd.moduleD.D2.sustainedAttentionScore || 'Analyzed'}</li>}
                                {sd.moduleD.D3 && <li>D3 Emotion: {sd.moduleD.D3.recognitionAccuracy || 'Analyzed'}</li>}
                                {sd.moduleD.D4 && <li>D4 Social Judgment: {sd.moduleD.D4.socialReasoningScore || 'Analyzed'}</li>}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
