import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { execFile } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDb, dbGet, dbRun, dbAll } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5002;
const JWT_SECRET = process.env.JWT_SECRET || 'neuromed_secure_jwt_secret_key_2026';

app.use(cors());
app.use(express.json());

// Initialize SQLite Database
initDb().catch(console.error);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'NeuroMed API', timestamp: new Date().toISOString() });
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ==========================================
// PYTHON ML ENGINE ENDPOINT
// ==========================================
app.post('/api/ml/process-test', (req, res) => {
  try {
    const payload = JSON.stringify(req.body);
    const pythonScriptPath = path.join(__dirname, 'ml_engine.py');

    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    execFile(pythonCmd, [pythonScriptPath, payload], (error, stdout, stderr) => {
      if (error) {
        console.error('Python ML Execution Error:', error, stderr);
        return res.status(500).json({ error: 'Python ML Engine processing failed', details: stderr });
      }

      try {
        const mlResult = JSON.parse(stdout);
        return res.json(mlResult);
      } catch (parseErr) {
        console.error('JSON Parse Error from Python stdout:', stdout);
        return res.status(500).json({ error: 'Failed to parse Python ML output' });
      }
    });
  } catch (err) {
    console.error('API ML Endpoint Error:', err);
    res.status(500).json({ error: 'Internal server error in Python ML endpoint' });
  }
});

// ==========================================
// AUTHENTICATION ENDPOINTS (Login & Register)
// ==========================================

// Password Complexity Validator (Requires Uppercase, Lowercase, Number, and Special Character)
const validatePasswordComplexity = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter (A-Z).';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter (a-z).';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number (0-9).';
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) {
    return 'Password must contain at least one special character (e.g. @, #, $, %, !, *, &, ?, etc.).';
  }
  return null;
};

// Register New Patient User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password, and full name are required.' });
    }

    const passwordError = validatePasswordComplexity(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    const existingUser = await dbGet('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await dbRun(
      'INSERT INTO users (email, password_hash, full_name, consent_completed, profile_completed) VALUES (?, ?, ?, 0, 0)',
      [email.toLowerCase().trim(), passwordHash, full_name.trim()]
    );

    const user = {
      id: result.lastID,
      email: email.toLowerCase().trim(),
      full_name: full_name.trim(),
      consent_completed: 0,
      profile_completed: 0
    };

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user
    });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Forgot Password - Initiate Recovery
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const user = await dbGet('SELECT id, email, full_name FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address.' });
    }

    // Generate 6-digit recovery code
    const recoveryCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins

    await dbRun(
      'INSERT INTO password_resets (email, code, expires_at, used) VALUES (?, ?, ?, 0)',
      [email.toLowerCase().trim(), recoveryCode, expiresAt]
    );

    console.log(`[Password Recovery] Generated Code for ${email}: ${recoveryCode}`);

    res.json({
      message: 'Password recovery verification code generated successfully.',
      recoveryCode,
      email: user.email
    });
  } catch (err) {
    console.error('Forgot Password Error:', err);
    res.status(500).json({ error: 'Failed to process password recovery request' });
  }
});

// Reset Password - Verify Code & Update Password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, recovery_code, new_password } = req.body;

    if (!email || !recovery_code || !new_password) {
      return res.status(400).json({ error: 'Email, recovery code, and new password are required.' });
    }

    const passwordError = validatePasswordComplexity(new_password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    const resetRecord = await dbGet(
      'SELECT * FROM password_resets WHERE email = ? AND code = ? AND used = 0 ORDER BY id DESC LIMIT 1',
      [email.toLowerCase().trim(), recovery_code.trim()]
    );

    if (!resetRecord) {
      return res.status(400).json({ error: 'Invalid or expired recovery code.' });
    }

    if (new Date(resetRecord.expires_at) < new Date()) {
      return res.status(400).json({ error: 'This recovery code has expired. Please request a new code.' });
    }

    const newHash = await bcrypt.hash(new_password, 10);

    // Update password in users table
    await dbRun('UPDATE users SET password_hash = ? WHERE email = ?', [newHash, email.toLowerCase().trim()]);
    // Mark code used
    await dbRun('UPDATE password_resets SET used = 1 WHERE id = ?', [resetRecord.id]);

    res.json({
      message: 'Password reset successfully. You can now sign in with your new password.'
    });
  } catch (err) {
    console.error('Reset Password Error:', err);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Login Patient User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        consent_completed: user.consent_completed,
        profile_completed: user.profile_completed
      }
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get Current Logged-in User Profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, email, full_name, consent_completed, profile_completed, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

// ==========================================
// CONSENT ENDPOINTS
// ==========================================

// Save Patient Consent Agreement
app.post('/api/consent', authenticateToken, async (req, res) => {
  try {
    const { agreed_hipaa, agreed_privacy, signature_name, signatureName, full_legal_name } = req.body;
    const finalSignature = (signature_name || signatureName || full_legal_name || '').trim();

    if (!agreed_hipaa || !agreed_privacy || !finalSignature) {
      return res.status(400).json({ error: 'You must agree to both terms and provide your digital signature.' });
    }

    const userId = req.user.id;

    await dbRun(
      `INSERT INTO consents (user_id, agreed_hipaa, agreed_privacy, signature_name)
       VALUES (?, ?, ?, ?)`,
      [userId, agreed_hipaa ? 1 : 0, agreed_privacy ? 1 : 0, finalSignature]
    );

    // Update user table
    await dbRun('UPDATE users SET consent_completed = 1 WHERE id = ?', [userId]);

    const updatedUser = await dbGet('SELECT id, email, full_name, consent_completed, profile_completed FROM users WHERE id = ?', [userId]);

    res.status(201).json({
      message: 'Consent agreed and signed successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Consent Error:', err);
    res.status(500).json({ error: 'Failed to record consent' });
  }
});

// ==========================================
// PATIENT PROFILE & MEDICAL HISTORY ENDPOINTS
// ==========================================

// Save or Update Full Patient Profile & Medical History
app.post('/api/patient/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      dob, gender, blood_type, height_cm, weight_kg,
      emergency_contact_name, emergency_contact_phone, primary_physician, insurance_provider,
      chronic_conditions, allergies, current_medications, past_surgeries, family_history, lifestyle_factors, chief_complaint
    } = req.body;

    // Check if patient profile exists
    const existingProfile = await dbGet('SELECT * FROM patient_profiles WHERE user_id = ?', [userId]);

    if (existingProfile) {
      await dbRun(
        `UPDATE patient_profiles SET dob=?, gender=?, blood_type=?, height_cm=?, weight_kg=?, emergency_contact_name=?, emergency_contact_phone=?, primary_physician=?, insurance_provider=? WHERE user_id=?`,
        [dob || '', gender || '', blood_type || '', height_cm || 0, weight_kg || 0, emergency_contact_name || '', emergency_contact_phone || '', primary_physician || '', insurance_provider || '', userId]
      );
    } else {
      await dbRun(
        `INSERT INTO patient_profiles (user_id, dob, gender, blood_type, height_cm, weight_kg, emergency_contact_name, emergency_contact_phone, primary_physician, insurance_provider)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, dob || '', gender || '', blood_type || '', height_cm || 0, weight_kg || 0, emergency_contact_name || '', emergency_contact_phone || '', primary_physician || '', insurance_provider || '']
      );
    }

    // Save Medical History JSONs
    const chronicJson = JSON.stringify(chronic_conditions || []);
    const allergiesJson = JSON.stringify(allergies || []);
    const medsJson = JSON.stringify(current_medications || []);
    const surgeriesJson = JSON.stringify(past_surgeries || []);
    const familyJson = JSON.stringify(family_history || []);
    const lifestyleJson = JSON.stringify(lifestyle_factors || {});

    const existingHistory = await dbGet('SELECT * FROM medical_histories WHERE user_id = ?', [userId]);

    if (existingHistory) {
      await dbRun(
        `UPDATE medical_histories SET chronic_conditions=?, allergies=?, current_medications=?, past_surgeries=?, family_history=?, lifestyle_factors=?, chief_complaint=?, updated_at=CURRENT_TIMESTAMP WHERE user_id=?`,
        [chronicJson, allergiesJson, medsJson, surgeriesJson, familyJson, lifestyleJson, chief_complaint || '', userId]
      );
    } else {
      await dbRun(
        `INSERT INTO medical_histories (user_id, chronic_conditions, allergies, current_medications, past_surgeries, family_history, lifestyle_factors, chief_complaint)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, chronicJson, allergiesJson, medsJson, surgeriesJson, familyJson, lifestyleJson, chief_complaint || '']
      );
    }

    // Mark user profile completed
    await dbRun('UPDATE users SET profile_completed = 1 WHERE id = ?', [userId]);

    const updatedUser = await dbGet('SELECT id, email, full_name, consent_completed, profile_completed FROM users WHERE id = ?', [userId]);

    res.json({
      message: 'Patient profile and medical history saved successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Patient Profile Save Error:', err);
    res.status(500).json({ error: err.message || 'Failed to save patient profile' });
  }
});

// Fetch Full Patient Profile and History
app.get('/api/patient/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const profile = await dbGet('SELECT * FROM patient_profiles WHERE user_id = ?', [userId]);
    const history = await dbGet('SELECT * FROM medical_histories WHERE user_id = ?', [userId]);
    const consent = await dbGet('SELECT * FROM consents WHERE user_id = ? ORDER BY agreed_at DESC LIMIT 1', [userId]);
    const user = await dbGet('SELECT id, email, full_name, consent_completed, profile_completed, created_at FROM users WHERE id = ?', [userId]);

    let parsedHistory = null;
    if (history) {
      parsedHistory = {
        id: history.id,
        chief_complaint: history.chief_complaint,
        updated_at: history.updated_at,
        chronic_conditions: history.chronic_conditions ? JSON.parse(history.chronic_conditions) : [],
        allergies: history.allergies ? JSON.parse(history.allergies) : [],
        current_medications: history.current_medications ? JSON.parse(history.current_medications) : [],
        past_surgeries: history.past_surgeries ? JSON.parse(history.past_surgeries) : [],
        family_history: history.family_history ? JSON.parse(history.family_history) : [],
        lifestyle_factors: history.lifestyle_factors ? JSON.parse(history.lifestyle_factors) : {}
      };
    }

    res.json({
      user,
      profile: profile || null,
      history: parsedHistory,
      consent: consent || null
    });
  } catch (err) {
    console.error('Fetch Patient Profile Error:', err);
    res.status(500).json({ error: 'Failed to fetch patient profile data' });
  }
});


// ==========================================
// TEST SESSION HISTORY ENDPOINTS
// ==========================================

// Save a completed test session
app.post('/api/test-sessions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { session_label, session_data } = req.body;

    if (!session_data) {
      return res.status(400).json({ error: 'session_data is required' });
    }

    const dataJson = typeof session_data === 'string' ? session_data : JSON.stringify(session_data);

    const result = await dbRun(
      `INSERT INTO test_sessions (user_id, session_label, session_data) VALUES (?, ?, ?)`,
      [userId, session_label || `Session ${new Date().toLocaleString()}`, dataJson]
    );

    res.status(201).json({
      message: 'Test session saved successfully',
      sessionId: result.lastID
    });
  } catch (err) {
    console.error('Test Session Save Error:', err);
    res.status(500).json({ error: 'Failed to save test session' });
  }
});

// Get all test sessions for current user (summary only, no full blob)
app.get('/api/test-sessions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const sessions = await dbAll(
      `SELECT id, session_label, completed_at, session_data FROM test_sessions WHERE user_id = ? ORDER BY completed_at DESC`,
      [userId]
    );

    const parsed = sessions.map((s) => {
      let summary = {};
      try {
        const data = JSON.parse(s.session_data);
        const fusion = data.diseaseFusion || data.multimodalTransformer || {};
        const preds = fusion.diseasePredictions || {};
        let topRisk = 'Low Risk';
        if (preds.frontotemporalDementia?.riskLevel && !preds.frontotemporalDementia.riskLevel.includes('Very Low')) {
          topRisk = `FTD: ${preds.frontotemporalDementia.riskLevel}`;
        } else if (preds.lewyBodyDementia?.riskLevel && !preds.lewyBodyDementia.riskLevel.includes('Very Low')) {
          topRisk = `LBD: ${preds.lewyBodyDementia.riskLevel}`;
        } else if (preds.alzheimersMCI?.riskLevel && !preds.alzheimersMCI.riskLevel.includes('Very Low')) {
          topRisk = `AD: ${preds.alzheimersMCI.riskLevel}`;
        } else if (preds.parkinsonsDisease?.riskLevel && !preds.parkinsonsDisease.riskLevel.includes('Very Low')) {
          topRisk = `PD: ${preds.parkinsonsDisease.riskLevel}`;
        } else if (data.moduleA?.speechFeatureVector?.parkinsonSpeechRisk) {
          topRisk = data.moduleA.speechFeatureVector.parkinsonSpeechRisk;
        }

        summary = {
          modulesCompleted: Object.keys(data).filter(k => data[k] && typeof data[k] === 'object'),
          language: data.language || null,
          ageGroup: data.ageGroup || null,
          overallRisk: topRisk,
        };
      } catch (_) {}
      return {
        id: s.id,
        session_label: s.session_label,
        completed_at: s.completed_at,
        summary,
        session_data: JSON.parse(s.session_data || '{}')
      };
    });

    res.json({ sessions: parsed });
  } catch (err) {
    console.error('Test Session Fetch Error:', err);
    res.status(500).json({ error: 'Failed to fetch test sessions' });
  }
});

// Delete a specific test session (only owner)
app.delete('/api/test-sessions/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const sessionId = parseInt(req.params.id, 10);

    const existing = await dbGet(`SELECT id FROM test_sessions WHERE id = ? AND user_id = ?`, [sessionId, userId]);
    if (!existing) {
      return res.status(404).json({ error: 'Session not found or access denied' });
    }

    await dbRun(`DELETE FROM test_sessions WHERE id = ? AND user_id = ?`, [sessionId, userId]);
    res.json({ message: 'Test session deleted successfully' });
  } catch (err) {
    console.error('Test Session Delete Error:', err);
    res.status(500).json({ error: 'Failed to delete test session' });
  }
});

// --- CLOUD AI INTEGRATION ENGINE (Gemini, OpenAI, Whisper, Groq) ---
let runtimeApiKeys = {
  gemini: process.env.GEMINI_API_KEY || '',
  openai: process.env.OPENAI_API_KEY || '',
  groq: process.env.GROQ_API_KEY || ''
};

// Get AI Configuration Status
app.get('/api/ai/status', (req, res) => {
  res.json({
    gemini: Boolean(runtimeApiKeys.gemini),
    openai: Boolean(runtimeApiKeys.openai),
    groq: Boolean(runtimeApiKeys.groq),
    hasAnyCloudKey: Boolean(runtimeApiKeys.gemini || runtimeApiKeys.openai || runtimeApiKeys.groq),
    activeSpeechEngine: runtimeApiKeys.groq ? 'Groq Whisper (Ultra-Fast)' : runtimeApiKeys.openai ? 'OpenAI Whisper v3' : 'Browser Web Speech API (Local)',
    activeReasoner: runtimeApiKeys.gemini ? 'Google Gemini 1.5 Clinical AI' : runtimeApiKeys.openai ? 'OpenAI GPT-4o Clinical AI' : 'Sentence-BERT / Local ML Pipeline'
  });
});

// Update Runtime AI Keys (Persisted to memory and .env file)
app.post('/api/ai/keys', (req, res) => {
  const { gemini, openai, groq } = req.body || {};
  if (gemini !== undefined) runtimeApiKeys.gemini = String(gemini).trim();
  if (openai !== undefined) runtimeApiKeys.openai = String(openai).trim();
  if (groq !== undefined) runtimeApiKeys.groq = String(groq).trim();

  // Try saving to .env file in server directory and root
  try {
    const envContent = `PORT=${PORT}\nJWT_SECRET=${JWT_SECRET}\nGEMINI_API_KEY=${runtimeApiKeys.gemini}\nOPENAI_API_KEY=${runtimeApiKeys.openai}\nGROQ_API_KEY=${runtimeApiKeys.groq}\n`;
    fs.writeFileSync(path.join(__dirname, '..', '.env'), envContent, 'utf8');
    fs.writeFileSync(path.join(__dirname, '.env'), envContent, 'utf8');
  } catch (err) {
    console.warn('Could not write .env file:', err.message);
  }

  res.json({
    message: 'AI API Keys updated successfully.',
    status: {
      gemini: Boolean(runtimeApiKeys.gemini),
      openai: Boolean(runtimeApiKeys.openai),
      groq: Boolean(runtimeApiKeys.groq)
    }
  });
});

// Cloud Whisper Audio Transcription Endpoint
app.post('/api/ai/transcribe', async (req, res) => {
  try {
    const { audioBase64, language = 'en', prompt = '' } = req.body || {};
    if (!audioBase64) {
      return res.status(400).json({ error: 'audioBase64 is required' });
    }

    const apiKey = runtimeApiKeys.groq || runtimeApiKeys.openai;
    const isGroq = Boolean(runtimeApiKeys.groq);

    if (!apiKey) {
      return res.json({
        fallback: true,
        message: 'No Whisper API key configured. Utilizing browser transcription.'
      });
    }

    // Convert base64 audio to Buffer and Blob
    const audioBuffer = Buffer.from(audioBase64.replace(/^data:audio\/\w+;base64,/, ''), 'base64');
    
    const formData = new FormData();
    const blob = new Blob([audioBuffer], { type: 'audio/webm' });
    formData.append('file', blob, 'audio.webm');
    formData.append('model', isGroq ? 'whisper-large-v3' : 'whisper-1');
    formData.append('language', language === 'zh' ? 'zh' : language);
    formData.append('response_format', 'verbose_json');
    if (prompt) formData.append('prompt', prompt);

    const endpoint = isGroq 
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      },
      body: formData
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('Whisper API Error:', resp.status, errText);
      return res.json({ fallback: true, error: errText });
    }

    const data = await resp.json();
    const words = data.words || [];
    const segments = data.segments || [];
    const duration = data.duration || 0;
    const transcript = data.text || '';

    // Calculate word-level micro-pauses
    let microPausesCount = 0;
    let longPausesCount = 0;
    for (let i = 1; i < words.length; i++) {
      const pause = (words[i].start - words[i-1].end);
      if (pause >= 0.25 && pause < 1.0) microPausesCount++;
      if (pause >= 1.0) longPausesCount++;
    }

    const wordsCount = transcript.split(/\s+/).filter(Boolean).length;
    const calculatedWpm = duration > 0 ? Math.round((wordsCount / (duration / 60))) : 0;

    res.json({
      success: true,
      transcript,
      duration,
      wordsCount,
      wpm: calculatedWpm,
      microPausesCount,
      longPausesCount,
      segments: segments.slice(0, 5)
    });
  } catch (err) {
    console.error('Transcription Handler Error:', err);
    res.json({ fallback: true, error: err.message });
  }
});

// ==========================================
// Local Ollama LLM Endpoints & Auto-Connector
// ==========================================
app.get('/api/ollama/status', async (req, res) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const resp = await fetch('http://127.0.0.1:11434/api/tags', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (resp.ok) {
      const data = await resp.json();
      const models = (data.models || []).map(m => m.name);
      return res.json({
        connected: true,
        endpoint: 'http://127.0.0.1:11434',
        models,
        activeModel: models.length > 0 ? models[0] : null,
        message: 'Ollama is running and connected'
      });
    }
    res.json({ connected: false, message: 'Ollama endpoint responded with non-200 status' });
  } catch (err) {
    res.json({ connected: false, message: 'Ollama service is offline on port 11434' });
  }
});

app.post('/api/ollama/pull', async (req, res) => {
  try {
    const { model = 'llama3.2' } = req.body || {};
    const resp = await fetch('http://127.0.0.1:11434/api/pull', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: model, stream: false })
    });
    if (resp.ok) {
      const data = await resp.json();
      return res.json({ success: true, model, data });
    }
    const errText = await resp.text();
    res.status(500).json({ error: errText || 'Failed to pull model' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cloud & Local LLM Semantic Reasoning Endpoint (Ollama / Gemini 1.5 / GPT-4o)
app.post('/api/ai/clinical-nlp', async (req, res) => {
  try {
    const { testType, transcript, targetStimulus, language = 'en', ageGroup = 'adult' } = req.body || {};

    const geminiKey = runtimeApiKeys.gemini;
    const openaiKey = runtimeApiKeys.openai;

    // Check if local Ollama is running
    let ollamaAvailable = false;
    let ollamaModel = 'llama3.2';
    try {
      const oCheck = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1500) });
      if (oCheck.ok) {
        const oData = await oCheck.json();
        const models = oData.models || [];
        if (models.length > 0) {
          ollamaModel = models[0].name;
          ollamaAvailable = true;
        }
      }
    } catch (_) {}

    if (!geminiKey && !openaiKey && !ollamaAvailable) {
      return res.json({ fallback: true, message: 'No LLM configured. Using local Sentence-BERT NLP.' });
    }

    const promptText = `
You are a senior clinical neuropsychologist and computational linguist evaluating cognitive speech patterns.
Test Type: ${testType}
Patient Age Group: ${ageGroup}
Language: ${language}
Target Stimulus/Story/Category: ${JSON.stringify(targetStimulus || {})}
Patient Spoken Response: "${transcript || ''}"

Evaluate the response carefully and return a valid JSON object strictly matching this schema:
{
  "semanticSimilarityScore": <number between 0 and 100>,
  "grammarScore": <number between 0 and 100>,
  "thematicCompletenessScore": <number between 0 and 100>,
  "anomiaMarkersDetected": [<string of any vague substitution words or empty nouns used, e.g. "thing", "stuff", "whatchamacallit">],
  "semanticParaphasias": [<string of any incorrect word substitutions>],
  "speechComplexityLevel": <"High" | "Normal" | "Reduced" | "Significantly Impaired">,
  "clinicalObservations": "<1-2 sentence concise clinical diagnostic assessment>"
}
Ensure output is ONLY the raw JSON without markdown code fences.
`;

    let evaluationResult = null;
    let usedEngine = null;

    // 1. Try local Ollama if active
    if (ollamaAvailable) {
      try {
        const olResp = await fetch('http://127.0.0.1:11434/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollamaModel,
            prompt: promptText,
            format: 'json',
            stream: false,
            options: { temperature: 0.2 }
          }),
          signal: AbortSignal.timeout(15000)
        });
        if (olResp.ok) {
          const olData = await olResp.json();
          if (olData.response) {
            evaluationResult = JSON.parse(olData.response);
            usedEngine = `Ollama (${ollamaModel})`;
          }
        }
      } catch (err) {
        console.warn('Ollama generate attempt error:', err.message);
      }
    }

    // 2. Try Gemini
    if (!evaluationResult && geminiKey) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const gResp = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
        })
      });
      if (gResp.ok) {
        const gData = await gResp.json();
        const rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          try {
            evaluationResult = JSON.parse(rawText);
            usedEngine = 'Gemini 1.5 Flash';
          } catch (_) {}
        }
      }
    }

    // 3. Try OpenAI
    if (!evaluationResult && openaiKey) {
      const oResp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          response_format: { type: "json_object" },
          messages: [
            { role: 'system', content: 'You are a board-certified clinical neuropsychologist evaluating cognitive speech.' },
            { role: 'user', content: promptText }
          ],
          temperature: 0.2
        })
      });
      if (oResp.ok) {
        const oData = await oResp.json();
        const rawText = oData.choices?.[0]?.message?.content;
        if (rawText) {
          try {
            evaluationResult = JSON.parse(rawText);
            usedEngine = 'GPT-4o';
          } catch (_) {}
        }
      }
    }

    if (evaluationResult) {
      return res.json({ success: true, aiEngine: usedEngine, evaluation: evaluationResult });
    }

    res.json({ fallback: true, message: 'Could not parse LLM response, fallback to local NLP.' });
  } catch (err) {
    console.error('Clinical NLP Handler Error:', err);
    res.json({ fallback: true, error: err.message });
  }
});

// Cloud & Local LLM Neurologist Differential Synthesis Endpoint
app.post('/api/ai/clinical-synthesis', async (req, res) => {
  try {
    const { sessionData, userProfile } = req.body || {};
    const geminiKey = runtimeApiKeys.gemini;
    const openaiKey = runtimeApiKeys.openai;

    // Check if local Ollama is running
    let ollamaAvailable = false;
    let ollamaModel = 'llama3.2';
    try {
      const oCheck = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1500) });
      if (oCheck.ok) {
        const oData = await oCheck.json();
        const models = oData.models || [];
        if (models.length > 0) {
          ollamaModel = models[0].name;
          ollamaAvailable = true;
        }
      }
    } catch (_) {}

    if (!geminiKey && !openaiKey && !ollamaAvailable) {
      return res.json({ fallback: true, message: 'No LLM configured.' });
    }

    const synthesisPrompt = `
You are a Board-Certified Neurologist conducting a diagnostic synthesis on a completed 6-Module Multimodal Cognitive & Motor Screening.
Patient Profile: ${JSON.stringify(userProfile || {})}
Module Screening Results: ${JSON.stringify(sessionData || {})}

Write an authoritative, highly empathetic, and clinically precise Neurologist Diagnostic Summary.
Return a valid JSON object strictly matching this schema:
{
  "neurologistSummary": "<concise 3-4 sentence comprehensive diagnostic summary explaining the patient's performance>",
  "weakestDomainAnalysis": "<clinical interpretation of the primary neurological vulnerability if any>",
  "preservedStrengths": "<positive acknowledgement of intact cognitive or motor domains>",
  "actionableRecommendations": [
    "<recommendation 1>",
    "<recommendation 2>",
    "<recommendation 3>"
  ],
  "differentialDiagnosticNotes": "<nuanced differential commentary between Alzheimer's, Parkinson's, FTD, LBD, and Healthy Aging>"
}
Ensure output is ONLY raw JSON.
`;

    let synthesisResult = null;
    let usedEngine = null;

    // 1. Try local Ollama if active
    if (ollamaAvailable) {
      try {
        const olResp = await fetch('http://127.0.0.1:11434/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollamaModel,
            prompt: synthesisPrompt,
            format: 'json',
            stream: false,
            options: { temperature: 0.2 }
          }),
          signal: AbortSignal.timeout(20000)
        });
        if (olResp.ok) {
          const olData = await olResp.json();
          if (olData.response) {
            synthesisResult = JSON.parse(olData.response);
            usedEngine = `Ollama (${ollamaModel})`;
          }
        }
      } catch (err) {
        console.warn('Ollama synthesis attempt error:', err.message);
      }
    }

    // 2. Try Gemini
    if (!synthesisResult && geminiKey) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const gResp = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: synthesisPrompt }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
        })
      });
      if (gResp.ok) {
        const gData = await gResp.json();
        const rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          try {
            synthesisResult = JSON.parse(rawText);
            usedEngine = 'Gemini 1.5 Flash';
          } catch (_) {}
        }
      }
    }

    // 3. Try OpenAI
    if (!synthesisResult && openaiKey) {
      const oResp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          response_format: { type: "json_object" },
          messages: [
            { role: 'system', content: 'You are a board-certified neurologist writing a clinical synthesis.' },
            { role: 'user', content: synthesisPrompt }
          ],
          temperature: 0.2
        })
      });
      if (oResp.ok) {
        const oData = await oResp.json();
        const rawText = oData.choices?.[0]?.message?.content;
        if (rawText) {
          try {
            synthesisResult = JSON.parse(rawText);
            usedEngine = 'GPT-4o';
          } catch (_) {}
        }
      }
    }

    if (synthesisResult) {
      return res.json({ success: true, aiEngine: usedEngine, synthesis: synthesisResult });
    }

    res.json({ fallback: true, message: 'Synthesis fallback.' });
  } catch (err) {
    console.error('Clinical Synthesis Error:', err);
    res.json({ fallback: true, error: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Healthcare Backend Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n⚠️ Port ${PORT} is already in use by another running process.`);
    console.error(`💡 Solution: Close any background terminal or run this command to free the port:`);
    console.error(`   Get-NetTCPConnection -LocalPort ${PORT} | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }\n`);
  } else {
    console.error('Server Error:', err);
  }
});
