import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, FileText, UserCheck, LogOut, HeartPulse, Eye, Edit3, Home, Play } from 'lucide-react';
import AuthView from './components/AuthView';
import ConsentView from './components/ConsentView';
import MedicalHistoryCollectorView from './components/MedicalHistoryCollectorView';
import DashboardView from './components/DashboardView';
import HomeView from './components/HomeView';
import TestView from './components/TestView';

export default function App() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1); // 1: Auth, 2: Consent, 3: Profile Collection, 4: Profile View, 5: Home Page, 6: Test Page
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Check auth session on startup
  useEffect(() => {
    const token = localStorage.getItem('neuro_token');
    if (!token) {
      setLoading(false);
      setStep(1);
      return;
    }

    fetch('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error('Session expired');
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        determineNextStep(data.user);
      })
      .catch(() => {
        localStorage.removeItem('neuro_token');
        setUser(null);
        setStep(1);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const determineNextStep = (u) => {
    if (!u) {
      setStep(1);
      return;
    }
    if (!u.consent_completed) {
      setStep(2);
    } else if (!u.profile_completed) {
      setStep(3);
    } else {
      setStep(5); // Land on Home page
    }
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    determineNextStep(userData);
  };

  const handleConsentSigned = (updatedUser) => {
    setUser(updatedUser);
    determineNextStep(updatedUser);
  };

  const handleProfileSaved = (updatedUser) => {
    setUser(updatedUser);
    determineNextStep(updatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('neuro_token');
    setUser(null);
    setStep(1);
  };

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <HeartPulse size={48} className="brand-icon" style={{ animation: 'pulse 1.5s infinite' }} />
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Initializing NeuroMed Patient Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="navbar">
        <div
          className="brand-logo"
          onClick={() => {
            if (user && user.profile_completed === 1) {
              setStep(5); // Redirect to Home Page
            } else if (user && user.consent_completed === 1) {
              setStep(3);
            } else {
              setStep(1);
            }
          }}
          title="Return to Home Page"
        >
          <Activity className="brand-icon" />
          <span>NeuroMed <span style={{ fontWeight: 400, fontSize: '0.9rem', color: 'var(--text-muted)' }}>| Patient Portal</span></span>
        </div>

        {user && (
          <div className="user-badge">
            <div style={{ display: 'flex', gap: '0.5rem', marginRight: '0.5rem' }}>
              {user.profile_completed === 1 && (
                <>
                  <button
                    className={`nav-link-btn ${step === 5 ? 'active' : ''}`}
                    onClick={() => setStep(5)}
                  >
                    <Home size={15} /> Home
                  </button>

                  <button
                    className={`nav-link-btn ${step === 4 ? 'active' : ''}`}
                    onClick={() => setStep(4)}
                  >
                    <Eye size={15} /> Profile View
                  </button>

                  <button
                    className={`nav-link-btn ${step === 6 ? 'active' : ''}`}
                    onClick={() => setStep(6)}
                  >
                    <Play size={15} /> Test
                  </button>
                </>
              )}

              {user.consent_completed === 1 && (
                <button
                  className={`nav-link-btn ${step === 3 ? 'active' : ''}`}
                  onClick={() => setStep(3)}
                >
                  <Edit3 size={15} /> Update Profile
                </button>
              )}
            </div>

            <span className="user-name">👤 {user.full_name}</span>
            <button className="btn-logout" onClick={handleLogout} title="Sign Out">
              <LogOut size={14} style={{ display: 'inline', marginRight: '4px' }} /> Logout
            </button>
          </div>
        )}
      </header>

      {/* Main Content Router */}
      <main className="content-wrapper">
        {step === 1 && <AuthView onAuthSuccess={handleAuthSuccess} />}
        {step === 2 && <ConsentView user={user} onConsentSigned={handleConsentSigned} />}
        {step === 3 && <MedicalHistoryCollectorView onProfileSaved={handleProfileSaved} />}
        {step === 4 && <DashboardView user={user} onEditProfile={() => setStep(3)} />}
        {step === 5 && (
          <HomeView
            user={user}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            onNavigateToTest={() => setStep(6)}
          />
        )}
        {step === 6 && (
          <TestView
            user={user}
            initialLanguage={selectedLanguage}
            onBackToHome={() => setStep(5)}
          />
        )}
      </main>
    </div>
  );
}
