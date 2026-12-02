# NeuroMed Clinical Research Datasets & Biomarker Corpus Guide

This document describes all dataset files, benchmarks, and external clinical cohorts utilized in the **NeuroMed** multimodal neurological diagnostic and screening platform.

---

## 📁 Included Dataset Files in this Bundle

1. **`uci_parkinsons_voice_dataset.csv`**
   - **Origin:** University of Oxford / UCI Machine Learning Repository
   - **Description:** 195 acoustic voice recordings of sustained phonation `/a/` comparing 31 individuals with Parkinson's Disease (PD) and healthy controls.
   - **Features:** 23 biomedical vocal features (Fundamental Frequency, Jitter, Shimmer, HNR, NHR, RPDE, DFA, Spread1/Spread2, D2, PPE).
   - **Target Column:** `status` (1 = Parkinson's Disease, 0 = Healthy Control).

2. **`neuromed_multimodal_clinical_task_bank.json`**
   - **Description:** Master structured repository of test stimuli, word lists, demographic story acquisitions, semantic ontologies, and psychomotor configurations across all 6 diagnostic modules:
     - **Module A:** Phonation passages in 4 languages, sustained vowel benchmarks, and PA-TA-KA DDK rates.
     - **Module B:** Scene description ground truth features, 4 semantic ontologies (Animals, Fruits/Vegetables, Supermarket items, Tools), and sentence completion cloze targets.
     - **Module C:** 5-word list recall pools, multi-age narrative acquisition scoring units, and 6-axial orientation prompts.
     - **Module D:** Simple Reaction Time (SRT) timing matrices, Continuous Performance (CPT Letter X) streams, Flanker stimuli, and social dilemma reasoning scenarios.
     - **Module E:** Archimedes spiral polar coordinates and alternating tapping parameters.
     - **Module F:** Anti-saccade visual inhibition trial rules and saccadic latency norms.

3. **`sample_multimodal_patient_records.json`**
   - **Description:** Structured cohort records with complete cross-modal feature vectors for Healthy Controls, Parkinson's (PD), Alzheimer's / MCI (AD), Frontotemporal Dementia (FTD), and Dementia with Lewy Bodies (DLB).

4. **`medical_portal.db` (SQLite Database)**
   - **Location:** `server/medical_portal.db`
   - **Description:** Application database containing relational schemas for users, patient clinical profiles, HIPAA consent logs, and saved diagnostic assessments.

---

## 🌐 Official Clinical Research Benchmark Datasets & Download Repositories

The algorithms and threshold models in this project were designed following key clinical neurodegenerative datasets:

### 1. The ADReSS & ADReSSo Challenges (Alzheimer's & MCI)
- **Primary Institution:** Interspeech / DementiaBank / NIH / University of Pittsburgh
- **Focus:** Spontaneous speech acoustic parameters, acoustic hesitation pauses, and linguistic complexity (Cookie Theft Picture Description).
- **Access / Download:** [https://dementia.talkbank.org/access/](https://dementia.talkbank.org/access/)

### 2. PC-GITA Database (Parkinson's Speech & Acoustic Dysarthria)
- **Primary Institution:** University of Antioquia / University of Erlangen-Nuremberg
- **Focus:** Multi-task phonation, Diadochokinesia (/pa-ta-ka/), monologue, and sentence reading recordings from PD patients and age-matched controls.
- **Access / Download:** [https://zenodo.org/record/3831862](https://zenodo.org/record/3831862)

### 3. UCI Oxford Parkinson's Voice Dataset
- **Primary Institution:** Max Little (Oxford University) & University of Colorado Denver
- **Access / Download:** [https://archive.ics.uci.edu/dataset/174/parkinsons](https://archive.ics.uci.edu/dataset/174/parkinsons)

### 4. mPower Study (Mobile Parkinson's Biomarker Study)
- **Primary Institution:** Sage Bionetworks / Nature Biotechnology
- **Focus:** Large-scale mobile tapping, voice phonation `/a/`, memory, and spiral drawing sensor data.
- **Access / Download:** [https://www.synapse.org/#!Synapse:syn4993293](https://www.synapse.org/#!Synapse:syn4993293)

### 5. PaHaW (Parkinson's Handwriting & Archimedes Spiral Database)
- **Primary Institution:** Brno University of Technology / St. Anne's University Hospital
- **Focus:** High-frequency digitized tablet Archimedes spiral drawings, handwriting kinetics, on-surface velocity, and tremor spectral features.
- **Access / Download:** [http://bdalab.utko.feec.vutbr.cz/](http://bdalab.utko.feec.vutbr.cz/)

---