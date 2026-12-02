# NeuroMed — Clinical Neurological Assessment & Patient Portal

NeuroMed is an advanced clinical diagnostic and screening platform for early detection of neurological disorders, including **Parkinson's Disease**, **Alzheimer's Disease (MCI)**, **Frontotemporal Dementia (FTD)**, and **Dementia with Lewy Bodies (DLB)**. 

The system combines a **React + Vite** patient portal, an **Express.js** API server, an **SQLite** medical database, and a **Python Multimodal ML Engine** integrated with **Llama 3.2 3B via Ollama** for clinical reasoning and signal fusion.

---

## 🏗️ Architecture Overview

- **Frontend Application (`src/`)**: Built with React 18, Vite, Lucide Icons, and Vanilla CSS for high-performance interactive clinical testing and patient history management.
- **Backend API Server (`server/server.js`)**: Express.js REST server for patient onboarding, HIPAA consent tracking, SQLite database persistence, and child-process execution of Python ML scripts.
- **Python ML Engine (`server/ml_engine.py`)**: Signal detection, natural language processing, acoustic features analysis, and neuropsychological score synthesis.
- **LLM Reasoning Layer (Ollama)**: Local Llama 3.2 3B LLM integration for contradiction checking, agrammatism detection, and normalized disease risk fusion.

---

## 📋 Prerequisites

Ensure you have the following installed on your environment:

1. **Node.js**: v18.0.0 or higher (`node -v`)
2. **npm**: v9.0.0 or higher (`npm -v`)
3. **Python 3**: v3.9 or higher (`python3 --version`)
4. **NumPy**: `pip3 install numpy`
5. **Ollama (Optional but recommended for LLM features)**:
   - Install Ollama from [ollama.com](https://ollama.com)
   - Pull the Llama 3.2 3B model:
     ```bash
     ollama pull llama3.2:3b
     ```

---

## 🚀 Getting Started & Running the Project

### 1. Clone & Install Dependencies

In the project root directory:

```bash
# Install Node.js dependencies
npm install
```

### 2. Ensure Ollama Service is Active (for LLM disease fusion & semantic scoring)

Start Ollama in a separate terminal tab:

```bash
ollama serve
```

*(Verify `llama3.2:3b` is pulled by running `ollama list`).*

### 3. Run the Development Server

Execute the unified development command:

```bash
npm run dev
```

This concurrently starts:
- 🟢 **Express Backend API Server**: `http://localhost:5002`
- ⚡ **Vite Frontend Client**: `http://localhost:3000`

Open `http://localhost:3000` in your web browser to access the patient portal.

---

## 🧪 Cognitive Diagnostic Modules & Tests

The portal administers 14 specialized sub-tests across 4 cognitive domains:

| Module | Domain | Sub-tests Included |
| :--- | :--- | :--- |
| **Module A** | **Speech & Acoustics** | **A1** Paragraph Reading (Prosody & Pause), **A2** Sustained Vowel (Vocal Tremor), **A3** PA-TA-KA (DDK Motor Rate) |
| **Module B** | **Language & NLP** | **B1** Picture Scene Description (Grammar & Syntactic Density), **B2** Category Naming (Semantic Fluency), **B3** Sentence Completion (Comprehension) |
| **Module C** | **Memory & Retention** | **C1** Immediate Recall, **C2** Story Recall (Information Decay), **C3** Delayed Recall, **C4** Orientation Questions (Time/Place/Person) |
| **Module D** | **Executive Function** | **D1** Reaction Time, **D2** Continuous Performance Attention (Signal Detection Theory $d'$), **D3** Emotion Recognition, **D4** Social Judgment (Prosocial Disinhibition) |

---

## 📄 License & System Status

Medical Portal Database (`server/medical_portal.db`) initializes automatically upon first launch. All session reports are downloadable as raw JSON diagnostic payloads or clinical reports.
