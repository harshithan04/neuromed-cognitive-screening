import React, { useState } from 'react';
import { Stethoscope, HeartPulse, Activity, AlertCircle, Plus, Trash2, CheckCircle2, ArrowRight, Shield } from 'lucide-react';

const COMMON_CONDITIONS = [
  'Hypertension (High BP)',
  'Type 2 Diabetes',
  'Asthma / Respiratory',
  'Coronary Heart Disease',
  'Neurological Condition',
  'Thyroid Disorder',
  'Chronic Kidney Disease',
  'High Cholesterol',
  'Migraine / Chronic Headache'
];

const COMMON_ALLERGIES = [
  'Penicillin',
  'Sulfa Drugs',
  'Aspirin / NSAIDs',
  'Latex',
  'Peanuts / Nuts',
  'Shellfish',
  'Pollen / Environmental'
];

export default function MedicalHistoryCollectorView({ onProfileSaved }) {
  // Section 1: Demographics
  const [dob, setDob] = useState('1990-05-15');
  const [gender, setGender] = useState('Female');
  const [bloodType, setBloodType] = useState('O+');
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('68');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [primaryPhysician, setPrimaryPhysician] = useState('');

  // Section 2: Chronic Conditions
  const [selectedConditions, setSelectedConditions] = useState(['Hypertension (High BP)']);
  const [customCondition, setCustomCondition] = useState('');

  // Section 3: Allergies
  const [selectedAllergies, setSelectedAllergies] = useState(['Penicillin']);
  const [customAllergy, setCustomAllergy] = useState('');

  // Section 4: Medications
  const [medications, setMedications] = useState([
    { name: 'Lisinopril', dosage: '10mg once daily' }
  ]);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');

  // Section 5: Lifestyle
  const [smokingStatus, setSmokingStatus] = useState('Non-Smoker');
  const [alcoholUse, setAlcoholUse] = useState('Occasional');
  const [exerciseFreq, setExerciseFreq] = useState('3-4 times/week');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch existing profile data if updating
  React.useEffect(() => {
    const token = localStorage.getItem('neuro_token');
    if (!token) return;
    fetch('/api/patient/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!data || !data.profile) return;
        const p = data.profile;
        const h = data.history || {};
        if (p.dob) setDob(p.dob);
        if (p.gender) setGender(p.gender);
        if (p.blood_type) setBloodType(p.blood_type);
        if (p.height_cm) setHeightCm(String(p.height_cm));
        if (p.weight_kg) setWeightKg(String(p.weight_kg));
        if (p.emergency_contact_name) setEmergencyName(p.emergency_contact_name);
        if (p.emergency_contact_phone) setEmergencyPhone(p.emergency_contact_phone);
        if (p.primary_physician) setPrimaryPhysician(p.primary_physician);
        if (h.chronic_conditions?.length) setSelectedConditions(h.chronic_conditions);
        if (h.allergies?.length) setSelectedAllergies(h.allergies);
        if (h.current_medications?.length) setMedications(h.current_medications);
        if (h.lifestyle_factors) {
          if (h.lifestyle_factors.smoking) setSmokingStatus(h.lifestyle_factors.smoking);
          if (h.lifestyle_factors.alcohol) setAlcoholUse(h.lifestyle_factors.alcohol);
          if (h.lifestyle_factors.exercise) setExerciseFreq(h.lifestyle_factors.exercise);
        }
      })
      .catch(() => {});
  }, []);

  // Chip togglers
  const toggleCondition = (cond) => {
    if (selectedConditions.includes(cond)) {
      setSelectedConditions(selectedConditions.filter((c) => c !== cond));
    } else {
      setSelectedConditions([...selectedConditions, cond]);
    }
  };

  const addCustomCondition = () => {
    if (customCondition.trim() && !selectedConditions.includes(customCondition.trim())) {
      setSelectedConditions([...selectedConditions, customCondition.trim()]);
      setCustomCondition('');
    }
  };

  const toggleAllergy = (allergy) => {
    if (selectedAllergies.includes(allergy)) {
      setSelectedAllergies(selectedAllergies.filter((a) => a !== allergy));
    } else {
      setSelectedAllergies([...selectedAllergies, allergy]);
    }
  };

  const addCustomAllergy = () => {
    if (customAllergy.trim() && !selectedAllergies.includes(customAllergy.trim())) {
      setSelectedAllergies([...selectedAllergies, customAllergy.trim()]);
      setCustomAllergy('');
    }
  };

  const addMedication = () => {
    if (medName.trim()) {
      setMedications([...medications, { name: medName.trim(), dosage: medDosage.trim() || 'As prescribed' }]);
      setMedName('');
      setMedDosage('');
    }
  };

  const removeMedication = (index) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const addSurgery = () => {
    if (customSurgery.trim()) {
      setSurgeries([...surgeries, customSurgery.trim()]);
      setCustomSurgery('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!emergencyName || !emergencyPhone) {
      setError('Please provide Emergency Contact details.');
      return;
    }

    setLoading(true);

    const payload = {
      dob,
      gender,
      blood_type: bloodType,
      height_cm: parseFloat(heightCm) || 0,
      weight_kg: parseFloat(weightKg) || 0,
      emergency_contact_name: emergencyName,
      emergency_contact_phone: emergencyPhone,
      primary_physician: primaryPhysician,
      insurance_provider: 'Standard Health Coverage',
      chronic_conditions: selectedConditions,
      allergies: selectedAllergies,
      current_medications: medications,
      lifestyle_factors: {
        smoking: smokingStatus,
        alcohol: alcoholUse,
        exercise: exerciseFreq
      }
    };

    try {
      const token = localStorage.getItem('neuro_token');
      const res = await fetch('/api/patient/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save patient medical profile');
      }

      onProfileSaved(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '12px', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '14px', color: '#2563EB' }}>
          <Stethoscope size={32} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Patient Medical Profile Collection</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Step 3 of 3: Build your comprehensive baseline medical history for clinical care
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* SECTION 1: Vitals & Demographics */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#2563EB', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          1. Basic Vitals & Demographics
        </h3>

        <div className="grid-3">
          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              className="input-field"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Gender Identifier</label>
            <select className="input-field" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group">
            <label>Blood Type</label>
            <select className="input-field" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label>Height (cm)</label>
            <input
              type="number"
              className="input-field"
              placeholder="e.g. 170"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              className="input-field"
              placeholder="e.g. 68"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: '0.5rem' }}>
          <div className="form-group">
            <label>Emergency Contact Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Ramesh Sharma (Spouse)"
              value={emergencyName}
              onChange={(e) => setEmergencyName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Emergency Contact Phone</label>
            <input
              type="tel"
              className="input-field"
              placeholder="+91 98765 43210"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              required
            />
          </div>
        </div>

        {/* SECTION 2: Chronic Conditions */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '2rem 0 1rem', color: '#2563EB', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          2. Existing Chronic Conditions / Medical History
        </h3>

        <div className="form-group">
          <label>Select any active or diagnosed conditions:</label>
          <div className="tag-grid">
            {COMMON_CONDITIONS.map((cond) => (
              <span
                key={cond}
                className={`tag-chip ${selectedConditions.includes(cond) ? 'selected' : ''}`}
                onClick={() => toggleCondition(cond)}
              >
                {selectedConditions.includes(cond) ? '✓ ' : '+ '}
                {cond}
              </span>
            ))}
          </div>
        </div>

        <div className="form-group" style={{ flexDirection: 'row', gap: '0.5rem', marginTop: '0.75rem' }}>
          <input
            type="text"
            className="input-field"
            placeholder="Add custom condition (e.g. Epilepsy)..."
            value={customCondition}
            onChange={(e) => setCustomCondition(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomCondition(); } }}
          />
          <button type="button" className="btn-secondary" onClick={addCustomCondition} style={{ minWidth: '90px' }}>
            <Plus size={16} /> Add
          </button>
        </div>

        {/* SECTION 3: Allergies & Medications */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '2rem 0 1rem', color: '#2563EB', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          3. Allergies & Current Prescriptions
        </h3>

        <div className="form-group">
          <label>Known Drug / Food / Environmental Allergies:</label>
          <div className="tag-grid">
            {COMMON_ALLERGIES.map((allergy) => (
              <span
                key={allergy}
                className={`tag-chip ${selectedAllergies.includes(allergy) ? 'selected' : ''}`}
                onClick={() => toggleAllergy(allergy)}
              >
                {selectedAllergies.includes(allergy) ? '✓ ' : '+ '}
                {allergy}
              </span>
            ))}
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label>Current Medications:</label>
          <div className="grid-2">
            <input
              type="text"
              className="input-field"
              placeholder="Medication Name (e.g. Metformin)"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Dosage (e.g. 500mg twice daily)"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
              />
              <button type="button" className="btn-secondary" onClick={addMedication}>
                <Plus size={16} />
              </button>
            </div>
          </div>

          {medications.length > 0 && (
            <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {medications.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 0.85rem', borderRadius: '8px', fontSize: '0.875rem' }}>
                  <span><strong>{m.name}</strong> — {m.dosage}</span>
                  <button type="button" onClick={() => removeMedication(i)} style={{ background: 'none', border: 'none', color: '#F43F5E', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 4: Lifestyle Factors */}
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '2rem 0 1rem', color: '#2563EB', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          4. Lifestyle Factors
        </h3>

        <div className="grid-3">
          <div className="form-group">
            <label>Tobacco / Smoking</label>
            <select className="input-field" value={smokingStatus} onChange={(e) => setSmokingStatus(e.target.value)}>
              <option value="Non-Smoker">Non-Smoker</option>
              <option value="Former Smoker">Former Smoker</option>
              <option value="Occasional">Occasional</option>
              <option value="Regular Smoker">Regular Smoker</option>
            </select>
          </div>

          <div className="form-group">
            <label>Alcohol Consumption</label>
            <select className="input-field" value={alcoholUse} onChange={(e) => setAlcoholUse(e.target.value)}>
              <option value="None">None</option>
              <option value="Occasional">Occasional</option>
              <option value="Moderate (1-2/day)">Moderate (1-2/day)</option>
              <option value="Heavy">Heavy</option>
            </select>
          </div>

          <div className="form-group">
            <label>Physical Exercise</label>
            <select className="input-field" value={exerciseFreq} onChange={(e) => setExerciseFreq(e.target.value)}>
              <option value="Sedentary">Sedentary</option>
              <option value="1-2 times/week">1-2 times/week</option>
              <option value="3-4 times/week">3-4 times/week</option>
              <option value="Daily Athletic">Daily Athletic</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ marginTop: '2rem', padding: '1.1rem' }}
        >
          {loading ? 'Saving Profile to Database...' : (
            <>
              Complete Onboarding & View Patient Dashboard <CheckCircle2 size={20} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
