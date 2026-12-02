import React, { useState } from 'react';
import { ShieldCheck, FileText, CheckSquare, AlertCircle, ArrowRight, Lock } from 'lucide-react';

export default function ConsentView({ user, onConsentSigned }) {
  const [agreedHipaa, setAgreedHipaa] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [signatureName, setSignatureName] = useState(user?.full_name || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!agreedHipaa || !agreedPrivacy) {
      setError('You must agree to both the HIPAA Privacy Policy and Data Collection terms.');
      return;
    }

    if (!signatureName.trim()) {
      setError('Please provide your digital signature (full legal name).');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('neuro_token');
      const res = await fetch('/api/consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          agreed_hipaa: true,
          agreed_privacy: true,
          signature_name: signatureName
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit consent document');
      }

      onConsentSigned(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ padding: '12px', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '14px', color: '#2563EB' }}>
          <FileText size={32} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Consent & Privacy Agreement</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Step 2 of 3: Please review medical data authorization and terms before creating your profile
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Terms & Conditions Scrollable Container */}
      <div className="consent-doc-box">
        <h4>1. Confidential Medical Record Handling</h4>
        <p>
          By creating a profile on NeuroMed, you authorize our secure healthcare system to store, process, and retain your personal medical history, vitals, allergy records, and diagnostic baseline data in accordance with strict HIPAA guidelines and encryption standards.
        </p>

        <h4>2. Data Encryption & Patient Rights</h4>
        <p>
          Your health metrics are stored using end-to-end SQLite encrypted data layer protocols. You retain full ownership of your profile data and may update, request export, or revoke authorization at any time through your patient account dashboard.
        </p>

        <h4>3. Use for Care Coordination & Clinical Review</h4>
        <p>
          The medical history provided in the subsequent step will be made available to assigned attending physicians, specialists, and authorized healthcare coordinators for accurate diagnosis and tailored health assessments.
        </p>

        <h4>4. Electronic Signature Verification</h4>
        <p>
          By typing your full legal name below and checking the acknowledgment boxes, you certify that you are the patient or legal guardian authorized to execute this consent form.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="checkbox-group" onClick={() => setAgreedHipaa(!agreedHipaa)}>
          <input
            type="checkbox"
            checked={agreedHipaa}
            onChange={(e) => setAgreedHipaa(e.target.checked)}
          />
          <label>
            I have read and agree to the <strong>HIPAA Patient Privacy & Notice of Privacy Practices</strong>.
          </label>
        </div>

        <div className="checkbox-group" onClick={() => setAgreedPrivacy(!agreedPrivacy)}>
          <input
            type="checkbox"
            checked={agreedPrivacy}
            onChange={(e) => setAgreedPrivacy(e.target.checked)}
          />
          <label>
            I authorize the digital collection and confidential storage of my medical history profile.
          </label>
        </div>

        <div className="form-group" style={{ marginTop: '1.5rem' }}>
          <label>Electronic Digital Signature (Type Full Name)</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Rahul S. Sharma"
            value={signatureName}
            onChange={(e) => setSignatureName(e.target.value)}
            required
          />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginTop: '0.2rem' }}>
            Timestamp will be legally recorded upon agreement: {new Date().toLocaleDateString()}
          </span>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading || !agreedHipaa || !agreedPrivacy || !signatureName.trim()}
          style={{ marginTop: '1.5rem' }}
        >
          {loading ? 'Recording Consent...' : (
            <>
              Accept & Proceed to Profile Collection <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
