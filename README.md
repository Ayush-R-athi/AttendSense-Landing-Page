<div align="center">

<img src="static/img/app_logo.png" alt="AttendSense Logo" width="80"/>

# AttendSense

### AI-Powered Classroom Attendance — No Roll Call. Ever.

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-attendsense.streamlit.app-5865F2?style=for-the-badge)](https://attendsense.streamlit.app/)
[![Landing Page](https://img.shields.io/badge/🌐_Landing_Page-attendsense.com-000000?style=for-the-badge)](https://attendsense-main.streamlit.app/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)](https://streamlit.io)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

> Teachers take a photo or record audio. The AI marks everyone present. Done.

</div>

---

## What is AttendSense?

AttendSense is a dual-modality AI attendance system that replaces manual roll call entirely. Teachers scan a classroom photo or record audio — the system identifies every student automatically using face and voice biometrics. Students register once; the AI recognizes them forever.

**No passwords. No paper. No calling names.**

---

## Screenshots

| Landing | Teacher Dashboard | Face Attendance |
|---|---|---|
| ![Landing](static/img/demo/snap-landing.png) | ![Dashboard](static/img/demo/snap-teacher-flow-2-dashboard.png) | ![Face](static/img/demo/snap-teacher-flow-5.2-photo-attendance.png) |

| Voice Attendance | Student Dashboard | QR Enrollment |
|---|---|---|
| ![Voice](static/img/demo/snap-teacher-flow-5.1-voice-attendance.png) | ![Student](static/img/demo/snap-student-flow-3-dashboard.png) | ![QR](static/img/demo/snap-teacher-flow-4-share-qr-or-link.png) |

---

## Core Features

### 📸 Face Attendance
- Teacher adds one or more classroom photos (camera or upload)
- dlib detects all faces → ResNet extracts 128-dim embeddings → SVM classifies each face
- Cross-references with enrolled students → shows present/absent table
- Teacher reviews and confirms → saved to database

### 🎙️ Voice Attendance
- Teacher records classroom audio
- librosa splits audio by silence into individual speaker segments
- Resemblyzer generates 256-dim voice embeddings per segment
- Cosine similarity matched against enrolled voice profiles (threshold 0.65)
- Highest-confidence match per student across all segments wins

### 🔐 Passwordless Student Login
- Student shows face to camera → SVM predicts identity → Euclidean distance verification (threshold 0.6)
- No username, no password — face is the key

### 📱 Smart QR Enrollment
- Each subject generates a unique QR code + shareable join URL via `segno`
- Students scan or click → auto-redirected to student portal → enrollment dialog pops up instantly

### 📊 Real-Time Analytics
- Per-subject average attendance bar charts
- At-risk student detection (below 75% threshold) with exact numbers
- Per-student breakdown across all subjects

---

## How It Works

### App Flow

```
app.py → checks session_state['login_type']
    ├── None        → Home Screen
    ├── "teacher"   → Teacher Portal
    └── "student"   → Student Portal

?join-code=XXXX → auto-redirect + enrollment dialog
```

### Teacher Portal — 4 Tabs

| Tab | What it does |
|-----|-------------|
| **Take Attendance** | Face scan (photos) or Voice scan (audio recording) |
| **Manage Subjects** | Create subjects, share QR codes, view student counts |
| **Attendance Records** | All past sessions grouped by timestamp, newest first |
| **Student Analytics** | Charts, at-risk table, per-student breakdowns |

### Student Portal

| Action | How |
|--------|-----|
| **Register** | Camera → face embedding + optional voice clip → saved to Supabase → SVM retrained |
| **Login** | Show face → SVM prediction + distance check → auto-login |
| **Dashboard** | All enrolled subjects with attendance % and ⚠️ warnings below 75% |
| **Enroll** | Search by name/code, scan QR, or click shared link |

---

## AI Pipelines

### Face Pipeline (`face_pipeline.py`)

```
Image
  → dlib frontal face detector
  → shape predictor (68 landmarks)
  → ResNet face descriptor
  → 128-dim embedding
  → SVM classifier (linear kernel, class_weight='balanced')
  → Euclidean distance verification (threshold 0.6)
  → Student ID
```

- Models loaded once and cached with `@st.cache_resource`
- When only 1 student exists, skips SVM and directly compares embeddings
- `train_classifier()` clears cache and retrains after every new registration

### Voice Pipeline (`voice_pipeline.py`)

```
Audio bytes
  → librosa load (16kHz)
  → preprocess_wav
  → Resemblyzer VoiceEncoder
  → 256-dim embedding
  → cosine similarity vs. all enrolled voice profiles
  → best match above threshold 0.65
  → Student ID
```

- Bulk mode: splits by silence (`top_db=30`), processes each segment independently
- Single-speaker mode: available for student login use case

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend / UI | Streamlit |
| Landing Page | Flask + HTML/CSS |
| Database | Supabase (PostgreSQL) |
| Face Detection | dlib (frontal face detector) |
| Face Landmarks | dlib shape predictor (68 points) |
| Face Embedding | dlib ResNet (128-dim) |
| Face Classification | scikit-learn SVM (linear kernel) |
| Voice Embedding | Resemblyzer (256-dim) |
| Audio Processing | librosa (16kHz, silence splitting) |
| Password Hashing | bcrypt |
| QR Code Generation | segno |
| Image Processing | Pillow (PIL), NumPy |
| Data Analysis | pandas |
| Fonts | Google Fonts — Climate Crisis + Outfit |
| Secrets Management | Streamlit secrets (`secrets.toml`) |
| Deployment | Streamlit Cloud |

---

## Database Schema

```
teachers          → teacher_id, username, password (bcrypt), name
students          → student_id, name, face_embedding (128-dim), voice_embedding (256-dim)
subjects          → subject_id, subject_code, name, section, teacher_id
subject_students  → student_id, subject_id  (enrollment junction)
attendance_logs   → student_id, subject_id, timestamp, is_present
```

---

## Project Structure

```
AttendSense/
├── app.py                              # Entry point — Flask landing page
├── requirements.txt
├── .streamlit/
│   └── secrets.toml                    # Supabase credentials
├── static/
│   ├── css/style.css
│   ├── js/script.js
│   └── img/
│       ├── app_logo.png
│       └── demo/                       # UI screenshots
└── src/
    ├── screens/
    │   ├── home_screen.py              # Streamlit landing
    │   ├── teacher_screen.py           # Full teacher portal
    │   └── student_screen.py           # Full student portal
    ├── pipelines/
    │   ├── face_pipeline.py            # dlib + SVM face recognition
    │   └── voice_pipeline.py           # Resemblyzer voice recognition
    ├── database/
    │   ├── config.py                   # Supabase client
    │   └── dp.py                       # All DB operations
    ├── components/
    │   ├── header.py / footer.py
    │   ├── subject_card.py
    │   ├── create_subject_dialog.py
    │   ├── share_subject_dialog.py
    │   ├── enroll_dialog.py
    │   ├── dialog_auto_enroll.py
    │   ├── dialog_add_photo.py
    │   ├── dialog_attendance_results.py
    │   └── dialog_voice_attendance.py
    └── ui/
        └── base_layout.py              # Global CSS, fonts, colors
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- A [Supabase](https://supabase.com) project with the schema above
- dlib model files:
  - `shape_predictor_68_face_landmarks.dat`
  - `dlib_face_recognition_resnet_model_v1.dat`

### Installation

```bash
git clone https://github.com/your-username/AttendSense.git
cd AttendSense
pip install -r requirements.txt
```

### Configuration

Create `.streamlit/secrets.toml`:

```toml
SUPABASE_URL = "https://<your-project>.supabase.co"
SUPABASE_KEY = "<your-anon-key>"
```

### Run

```bash
# Landing page (Flask)
python app.py

# Streamlit app
streamlit run src/app.py
```

---

## What Makes It Unique

| Feature | Why it matters |
|---------|---------------|
| **Zero manual input** | Teacher takes a photo — AI does the rest |
| **Dual AI modality** | Face AND voice recognition, both fully independent |
| **Passwordless login** | Face is the student's password |
| **Smart enrollment** | QR code / link sharing with auto-enroll on click |
| **At-risk detection** | Real-time 75% threshold alerts per student per subject |
| **Instant retraining** | SVM retrains immediately after every new student registration |

---

## License

This project is for educational and demonstration purposes.

---

<div align="center">

Built with ❤️ for educators everywhere.

**[Try AttendSense →](https://attendsense.streamlit.app/)**

</div>
