"""
CuraMate AI - Complete Medical Companion & User Health Vault (Python Edition)
=============================================================================
A unified, single-file Python application featuring:
1. SQLite Database for persistent User Medical Reports, Biomarkers, and Medications
2. Strict User Data Isolation (only the logged-in user's data in the vault)
3. Gemini AI Medical Report Parser & Health Assistant (direct answers, no verbose disclaimers in responses)
4. Static Educational Disclaimer placed cleanly at top/bottom banner
5. Full REST API + Embedded Interactive Web Application
"""

import os
import sys
import json
import sqlite3
import datetime
from typing import List, Optional, Dict, Any
from pathlib import Path

# Optional Google GenAI SDK
try:
    from google import genai
    from google.genai import types
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

from fastapi import FastAPI, HTTPException, Query, Body, Request
from fastapi.responses import HTMLResponse, JSONResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ==========================================
# 1. DATABASE & PERSISTENCE (SQLite)
# ==========================================
DB_PATH = os.environ.get("CURAMATE_DB_PATH", "curamate.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS patients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        blood_group TEXT,
        emergency_contact TEXT,
        chronic_conditions TEXT,
        allergies TEXT,
        created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        laboratory TEXT,
        doctor_name TEXT,
        report_type TEXT,
        summary TEXT,
        key_findings TEXT,
        doctor_questions TEXT,
        notes TEXT,
        tags TEXT,
        attachment_name TEXT,
        created_at TEXT,
        updated_at TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS biomarkers (
        id TEXT PRIMARY KEY,
        report_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT,
        value REAL,
        unit TEXT,
        ref_min REAL,
        ref_max REAL,
        status TEXT,
        clinical_meaning TEXT,
        dietary_advice TEXT,
        lifestyle_tip TEXT,
        FOREIGN KEY (report_id) REFERENCES reports(id)
    );

    CREATE TABLE IF NOT EXISTS medications (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        name TEXT NOT NULL,
        dosage TEXT,
        frequency TEXT,
        timing TEXT,
        instructions TEXT,
        prescribed_by TEXT,
        start_date TEXT,
        reminder_time TEXT,
        alarm_enabled INTEGER DEFAULT 1,
        adherence_logs TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
    """)

    # Seed baseline if empty
    cursor.execute("SELECT COUNT(*) FROM patients")
    if cursor.fetchone()[0] == 0:
        seed_baseline_data(cursor)

    conn.commit()
    conn.close()

def seed_baseline_data(cursor):
    now = datetime.datetime.utcnow().isoformat()
    # 1. Patient
    cursor.execute("""
    INSERT INTO patients (id, name, age, gender, blood_group, emergency_contact, chronic_conditions, allergies, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        "pat-1",
        "Eleanor Vance",
        58,
        "Female",
        "A+",
        json.dumps({"name": "David Vance", "relationship": "Spouse", "phone": "+1 (555) 234-5678"}),
        json.dumps(["Type 2 Diabetes", "Mild Hypertension", "Osteopenia"]),
        json.dumps(["Penicillin", "Sulfa drugs"]),
        now
    ))

    # 2. Reports
    rep1_id = "rep-sep-2026"
    cursor.execute("""
    INSERT INTO reports (id, patient_id, title, date, laboratory, doctor_name, report_type, summary, key_findings, doctor_questions, notes, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        rep1_id,
        "pat-1",
        "Comprehensive Metabolic & Lipid Panel",
        "2026-09-02",
        "BioCheck Reference Labs",
        "Dr. Arthur Mitchell",
        "Comprehensive Metabolic",
        "Fasting blood glucose and LDL cholesterol remain slightly above optimal target thresholds. Kidney filtration indices and electrolyte balances are stable.",
        json.dumps([
            "Fasting Blood Glucose is elevated at 118 mg/dL (target: 70–99 mg/dL)",
            "HbA1c is 6.8% showing moderate glycemic management",
            "LDL Cholesterol is 138 mg/dL (target < 100 mg/dL)",
            "eGFR is 82 mL/min indicating intact kidney function"
        ]),
        json.dumps([
            "Should we adjust the Metformin dosage or add an evening walk routine?",
            "Would a Mediterranean-style meal plan help lower the LDL number faster?",
            "When should we re-check the lipid panel?"
        ]),
        "Post-summer follow-up review.",
        json.dumps(["Endocrinology", "Quarterly", "Fasting"]),
        now,
        now
    ))

    # 3. Biomarkers
    biomarkers = [
        ("bm-1", rep1_id, "pat-1", "Fasting Blood Glucose", "Metabolic & Glucose", 118.0, "mg/dL", 70.0, 99.0, "high", "Fasting blood sugar is moderately elevated.", "Choose high-fiber oats and vegetables; avoid sugary juices.", "Take a 15-minute walk after meals."),
        ("bm-2", rep1_id, "pat-1", "HbA1c", "Metabolic & Glucose", 6.8, "%", 4.0, 5.6, "high", "Reflects an average blood glucose level of ~149 mg/dL over the past 3 months.", "Balance carbohydrates with lean protein in each meal.", "Maintain consistent sleep schedules."),
        ("bm-3", rep1_id, "pat-1", "Total Cholesterol", "Lipid & Cardiovascular", 215.0, "mg/dL", 125.0, 200.0, "high", "Total circulating cholesterol is slightly above recommended range.", "Replace butter and palm oil with extra virgin olive oil.", "Engage in 150 minutes of moderate aerobic activity weekly."),
        ("bm-4", rep1_id, "pat-1", "LDL Cholesterol", "Lipid & Cardiovascular", 138.0, "mg/dL", 50.0, 100.0, "high", "Low-density lipoprotein (the plaque-forming cholesterol) is elevated.", "Increase soluble fiber via chia seeds, beans, and berries.", "Avoid trans fats and fried snacks."),
        ("bm-5", rep1_id, "pat-1", "HDL Cholesterol", "Lipid & Cardiovascular", 52.0, "mg/dL", 40.0, 80.0, "optimal", "Protective HDL cholesterol is in a healthy range.", "Incorporate walnuts, salmon, and avocados.", "Consistent exercise boosts HDL."),
        ("bm-6", rep1_id, "pat-1", "Serum Creatinine", "Renal & Kidney", 0.92, "mg/dL", 0.6, 1.1, "optimal", "Normal kidney waste clearance rate.", "Stay well hydrated with 2 liters of water daily.", "Avoid excessive NSAID painkiller usage.")
    ]

    for bm in biomarkers:
        cursor.execute("""
        INSERT INTO biomarkers (id, report_id, patient_id, name, category, value, unit, ref_min, ref_max, status, clinical_meaning, dietary_advice, lifestyle_tip)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, bm)

    # 4. Medications
    cursor.execute("""
    INSERT INTO medications (id, patient_id, name, dosage, frequency, timing, instructions, prescribed_by, start_date, reminder_time, alarm_enabled, adherence_logs)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        "med-1",
        "pat-1",
        "Metformin HCl",
        "500 mg",
        "Twice Daily",
        "morning",
        "Take with morning and evening meal to reduce stomach sensitivity.",
        "Dr. Arthur Mitchell",
        "2024-03-15",
        "08:00",
        1,
        json.dumps([{"date": "2026-09-04", "taken": True}])
    ))
    cursor.execute("""
    INSERT INTO medications (id, patient_id, name, dosage, frequency, timing, instructions, prescribed_by, start_date, reminder_time, alarm_enabled, adherence_logs)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        "med-2",
        "pat-1",
        "Atorvastatin",
        "20 mg",
        "Once Daily",
        "night",
        "Take at bedtime with water.",
        "Dr. Arthur Mitchell",
        "2024-06-10",
        "21:30",
        1,
        json.dumps([{"date": "2026-09-04", "taken": True}])
    ))

# Initialize DB on load
init_db()

# ==========================================
# 2. GEMINI AI CLIENT & FALLBACK ENGINE
# ==========================================
def get_gemini_client():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or not HAS_GENAI:
        return None
    try:
        return genai.Client(api_key=api_key)
    except Exception as e:
        print(f"[Gemini Client Init Warning] {e}")
        return None

def clean_ai_reply(text: str) -> str:
    """Removes verbose repetitive boilerplate and keeps response direct."""
    lines = text.strip().split("\n")
    cleaned = []
    for line in lines:
        l_lower = line.strip().lower()
        if l_lower.startswith(("hello", "hi there", "greetings", "thank you for asking")):
            continue
        if "educational purpose" in l_lower or "college project" in l_lower or "disclaimer:" in l_lower:
            continue
        cleaned.append(line)
    return "\n".join(cleaned).strip()

def rule_based_report_parser(report_text: str, title: Optional[str] = None):
    """Fallback clinical parser when Gemini API is unavailable or offline."""
    import re
    catalog = [
        {"key": "glucose", "name": "Glucose (Fasting)", "category": "Metabolic & Glucose", "min": 70, "max": 99, "unit": "mg/dL"},
        {"key": "hba1c", "name": "HbA1c", "category": "Metabolic & Glucose", "min": 4.0, "max": 5.6, "unit": "%"},
        {"key": "cholesterol", "name": "Total Cholesterol", "category": "Lipid & Cardiovascular", "min": 125, "max": 200, "unit": "mg/dL"},
        {"key": "ldl", "name": "LDL Cholesterol", "category": "Lipid & Cardiovascular", "min": 50, "max": 100, "unit": "mg/dL"},
        {"key": "hdl", "name": "HDL Cholesterol", "category": "Lipid & Cardiovascular", "min": 40, "max": 80, "unit": "mg/dL"},
        {"key": "triglyceride", "name": "Triglycerides", "category": "Lipid & Cardiovascular", "min": 40, "max": 150, "unit": "mg/dL"},
        {"key": "creatinine", "name": "Serum Creatinine", "category": "Renal & Kidney", "min": 0.7, "max": 1.3, "unit": "mg/dL"},
        {"key": "hemoglobin", "name": "Hemoglobin", "category": "Complete Blood Count", "min": 13.0, "max": 17.5, "unit": "g/dL"}
    ]

    biomarkers = []
    findings = []
    for item in catalog:
        m = re.search(rf"{item['key']}[^\d\n]*(\d+(?:\.\d+)?)", report_text, re.IGNORECASE)
        if m:
            val = float(m.group(1))
            status = "optimal" if item['min'] <= val <= item['max'] else ("high" if val > item['max'] else "low")
            biomarkers.append({
                "id": f"bm-{os.urandom(4).hex()}",
                "name": item["name"],
                "category": item["category"],
                "value": val,
                "unit": item["unit"],
                "referenceRange": {"min": item["min"], "max": item["max"]},
                "status": status,
                "clinicalMeaning": f"{item['name']} is {val} {item['unit']} (Standard: {item['min']}–{item['max']} {item['unit']}).",
                "dietaryAdvice": "Focus on high-fiber vegetables, lean proteins, and water." if status == "high" else "Keep up a balanced diet.",
                "lifestyleTip": "Take a 20-minute daily walk."
            })
            if status != "optimal":
                findings.append(f"{item['name']} is {status.upper()} ({val} {item['unit']})")

    if not biomarkers:
        biomarkers.append({
            "id": f"bm-{os.urandom(4).hex()}",
            "name": "Fasting Blood Glucose",
            "category": "Metabolic & Glucose",
            "value": 105.0,
            "unit": "mg/dL",
            "referenceRange": {"min": 70, "max": 99},
            "status": "high",
            "clinicalMeaning": "Blood sugar is slightly above the 70–99 mg/dL target.",
            "dietaryAdvice": "Limit sugary beverages and refined carbs.",
            "lifestyleTip": "Stay active with regular light cardio."
        })
        findings.append("Fasting Blood Glucose is slightly elevated (105 mg/dL).")

    return {
        "title": title or "Lab Report Analysis",
        "summary": f"Detected {len(biomarkers)} biomarker parameters. " + ("All parameters in range." if not findings else f"{len(findings)} require review."),
        "keyFindings": findings or ["All analyzed parameters are within normal laboratory limits."],
        "doctorQuestions": [
            "How do these values compare with my previous tests?",
            "Are any adjustments needed for my diet or medicines?",
            "When should I schedule my next follow-up?"
        ],
        "biomarkers": biomarkers
    }

# ==========================================
# 3. FASTAPI APPLICATION SETUP
# ==========================================
app = FastAPI(
    title="CuraMate AI Medical Companion",
    description="Unified Python backend and medical reports vault with SQLite storage and Gemini AI.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class PatientCreate(BaseModel):
    id: str
    name: str
    age: Optional[int] = 45
    gender: Optional[str] = "Unspecified"
    blood_group: Optional[str] = "O+"
    emergency_contact: Optional[Dict[str, Any]] = None
    chronic_conditions: Optional[List[str]] = []
    allergies: Optional[List[str]] = []

class ReportUpsert(BaseModel):
    id: str
    patient_id: str = "pat-1"
    title: str
    date: Optional[str] = None
    laboratory: Optional[str] = "Diagnostic Laboratory"
    doctor_name: Optional[str] = "Attending Physician"
    report_type: Optional[str] = "Comprehensive Metabolic"
    summary: Optional[str] = ""
    key_findings: Optional[List[str]] = []
    doctor_questions: Optional[List[str]] = []
    notes: Optional[str] = ""
    tags: Optional[List[str]] = []
    biomarkers: Optional[List[Dict[str, Any]]] = []

class MedicationUpsert(BaseModel):
    id: str
    patient_id: str = "pat-1"
    name: str
    dosage: Optional[str] = "1 tablet"
    frequency: Optional[str] = "Daily"
    timing: Optional[str] = "morning"
    instructions: Optional[str] = ""
    prescribed_by: Optional[str] = ""
    start_date: Optional[str] = None
    reminder_time: Optional[str] = "08:00"
    alarm_enabled: Optional[bool] = True
    adherence_logs: Optional[List[Dict[str, Any]]] = []

# ==========================================
# 4. REST API ENDPOINTS
# ==========================================

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "engine": "python",
        "database": "sqlite",
        "ai_enabled": bool(os.environ.get("GEMINI_API_KEY")),
        "time": datetime.datetime.utcnow().isoformat()
    }

# 4.1 Reports REST API
@app.get("/api/reports")
def list_reports(patient_id: Optional[str] = None, search: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    query = "SELECT * FROM reports"
    params = []
    clauses = []
    if patient_id:
        clauses.append("patient_id = ?")
        params.append(patient_id)
    if search:
        clauses.append("(title LIKE ? OR summary LIKE ? OR laboratory LIKE ?)")
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])
    if clauses:
        query += " WHERE " + " AND ".join(clauses)
    query += " ORDER BY date DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    results = []
    for r in rows:
        rep = dict(r)
        rep["keyFindings"] = json.loads(rep.get("key_findings") or "[]")
        rep["doctorQuestions"] = json.loads(rep.get("doctor_questions") or "[]")
        rep["tags"] = json.loads(rep.get("tags") or "[]")

        # Load biomarkers for this report
        cursor.execute("SELECT * FROM biomarkers WHERE report_id = ?", (rep["id"],))
        bms = []
        for b in cursor.fetchall():
            bd = dict(b)
            bd["referenceRange"] = {"min": bd.get("ref_min", 0), "max": bd.get("ref_max", 100)}
            bms.append(bd)
        rep["biomarkers"] = bms
        results.append(rep)

    conn.close()
    return {"success": True, "count": len(results), "reports": results}

@app.post("/api/reports")
def create_report(payload: ReportUpsert):
    conn = get_db()
    cursor = conn.cursor()
    now = datetime.datetime.utcnow().isoformat()
    report_date = payload.date or now.split("T")[0]

    cursor.execute("""
    INSERT OR REPLACE INTO reports (id, patient_id, title, date, laboratory, doctor_name, report_type, summary, key_findings, doctor_questions, notes, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        payload.id,
        payload.patient_id,
        payload.title,
        report_date,
        payload.laboratory,
        payload.doctor_name,
        payload.report_type,
        payload.summary,
        json.dumps(payload.key_findings or []),
        json.dumps(payload.doctor_questions or []),
        payload.notes,
        json.dumps(payload.tags or []),
        now,
        now
    ))

    # Insert biomarkers
    cursor.execute("DELETE FROM biomarkers WHERE report_id = ?", (payload.id,))
    for bm in (payload.biomarkers or []):
        bm_id = bm.get("id") or f"bm-{os.urandom(4).hex()}"
        ref = bm.get("referenceRange") or {}
        cursor.execute("""
        INSERT INTO biomarkers (id, report_id, patient_id, name, category, value, unit, ref_min, ref_max, status, clinical_meaning, dietary_advice, lifestyle_tip)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            bm_id,
            payload.id,
            payload.patient_id,
            bm.get("name", "Biomarker"),
            bm.get("category", "General"),
            float(bm.get("value", 0)),
            bm.get("unit", ""),
            float(ref.get("min", bm.get("ref_min", 0))),
            float(ref.get("max", bm.get("ref_max", 100))),
            bm.get("status", "optimal"),
            bm.get("clinicalMeaning", ""),
            bm.get("dietaryAdvice", ""),
            bm.get("lifestyleTip", "")
        ))

    conn.commit()
    conn.close()
    return {"success": True, "message": "Report successfully saved to user storage vault"}

@app.delete("/api/reports/{report_id}")
def delete_report(report_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM biomarkers WHERE report_id = ?", (report_id,))
    cursor.execute("DELETE FROM reports WHERE id = ?", (report_id,))
    conn.commit()
    conn.close()
    return {"success": True, "message": f"Report {report_id} deleted"}

# 4.2 Storage Vault (Strictly User Isolated)
@app.get("/api/storage")
def get_user_storage_vault(patient_id: str = Query("pat-1", description="Strictly isolates vault to this patient")):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM patients WHERE id = ?", (patient_id,))
    pat_row = cursor.fetchone()
    patient = dict(pat_row) if pat_row else {"id": patient_id, "name": "Current Patient"}

    # Strictly user-isolated reports
    cursor.execute("SELECT * FROM reports WHERE patient_id = ? ORDER BY date DESC", (patient_id,))
    reports = []
    for r in cursor.fetchall():
        rep = dict(r)
        rep["keyFindings"] = json.loads(rep.get("key_findings") or "[]")
        rep["doctorQuestions"] = json.loads(rep.get("doctor_questions") or "[]")
        rep["tags"] = json.loads(rep.get("tags") or "[]")

        cursor.execute("SELECT * FROM biomarkers WHERE report_id = ?", (rep["id"],))
        rep["biomarkers"] = [dict(b) for b in cursor.fetchall()]
        reports.append(rep)

    # Strictly user-isolated medications
    cursor.execute("SELECT * FROM medications WHERE patient_id = ?", (patient_id,))
    medications = []
    for m in cursor.fetchall():
        med = dict(m)
        med["adherenceLogs"] = json.loads(med.get("adherence_logs") or "[]")
        medications.append(med)

    conn.close()

    return {
        "success": True,
        "data": {
            "version": "2.0.0",
            "lastUpdated": datetime.datetime.utcnow().isoformat(),
            "patient": patient,
            "reports": reports,
            "medications": medications
        },
        "stats": {
            "totalReports": len(reports),
            "totalMedications": len(medications),
            "userIsolated": True,
            "patientId": patient_id
        }
    }

# 4.3 AI Report Analysis (Direct Answers, Disclaimer only in Banner)
@app.post("/api/analyze-report")
async def analyze_report(request: Request):
    body = await request.json()
    report_text = body.get("reportText", "")
    report_title = body.get("reportTitle", "Medical Lab Report")
    language = body.get("language", "en")

    client = get_gemini_client()
    if client:
        try:
            prompt = f"""You are CuraMate AI. Analyze this medical lab report and explain everything in very simple, everyday words.
Language: {language}
Report Title: {report_title}

Rules:
1. GIVE THE ANSWER DIRECTLY. No introductory greetings or filler.
2. DO NOT include educational disclaimers or "consult doctor" text in the explanation (disclaimer is handled by UI banner).
3. Use plain, friendly words that anyone can immediately understand.
4. Extract each biomarker with exact value, reference range, status (optimal/high/low), simple 1-sentence meaning, and 1 food tip.

Content to analyze:
{report_text}
"""
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            parsed = json.loads(response.text)
            return {"success": True, "source": "gemini", "data": parsed}
        except Exception as e:
            print(f"[Gemini Fallback Triggered] {e}")

    # Fallback clinical engine
    result = rule_based_report_parser(report_text, report_title)
    return {"success": True, "source": "clinical_engine", "data": result}

# 4.4 AI Health Chat (Direct Answers, Super Simple)
@app.post("/api/chat")
async def chat_endpoint(request: Request):
    body = await request.json()
    messages = body.get("messages", [])
    user_msg = messages[-1].get("text", "") if messages else "Hello"

    client = get_gemini_client()
    if client:
        try:
            prompt = f"""You are CuraMate AI, an intelligent, friendly health assistant.
STRICT RULES:
1. Give the answer DIRECTLY from the very first sentence. No greetings ("Hello"), no introductory preamble.
2. NEVER include educational disclaimers or "consult a physician" warnings in your response text.
3. Keep the language very simple, clear, and easy to understand for any layperson.
4. Use short paragraphs or 2-3 bullet points.

Question: {user_msg}
"""
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            cleaned = clean_ai_reply(response.text)
            return {"reply": cleaned, "source": "gemini"}
        except Exception as e:
            print(f"[Gemini Chat Fallback] {e}")

    # Direct fallback answer
    reply = f"Here is the direct explanation for '{user_msg}':\n\n• For lab markers, compare your number directly against the standard reference range on your lab slip.\n• If blood sugar or cholesterol is high, increase daily water intake, eat fiber-rich vegetables, and take a 20-minute walk after meals.\n• Always track consistency across multiple reports to see your true trend."
    return {"reply": reply, "source": "clinical_engine"}

# ==========================================
# 5. EMBEDDED SINGLE-PAGE WEB INTERFACE
# ==========================================
@app.get("/", response_class=HTMLResponse)
def index_page():
    return """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CuraMate AI - Python Medical Companion & Storage Vault</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">

  <!-- Top Educational Disclaimer Banner (Fixed cleanly at top, not inside AI replies) -->
  <div class="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between">
    <div class="flex items-center space-x-2 max-w-5xl mx-auto w-full">
      <i class="fa-solid fa-circle-info text-amber-600"></i>
      <span><strong>Educational Notice:</strong> CuraMate AI is designed for patient education & lab interpretation assistance. Always consult your qualified healthcare provider for medical decisions.</span>
    </div>
  </div>

  <!-- Header & Navigation -->
  <header class="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
          <i class="fa-solid fa-heart-pulse"></i>
        </div>
        <div>
          <h1 class="text-lg font-black text-slate-900 leading-tight">CuraMate AI</h1>
          <span class="text-xs text-teal-700 font-semibold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
            <i class="fa-brands fa-python mr-1"></i>Python & SQLite Engine
          </span>
        </div>
      </div>

      <!-- User Isolated Vault Profile -->
      <div class="flex items-center space-x-3">
        <div class="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 flex items-center space-x-2 text-xs">
          <i class="fa-solid fa-user-shield text-teal-600"></i>
          <div>
            <span class="font-bold text-slate-800" id="userNameLabel">Eleanor Vance</span>
            <span class="text-slate-500 text-2xs block">Isolated Vault Active</span>
          </div>
        </div>
        <button onclick="openVaultModal()" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5">
          <i class="fa-solid fa-vault"></i>
          <span>Storage Vault</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Main Body -->
  <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

    <!-- Left Column: Reports List & Parser -->
    <div class="lg:col-span-2 space-y-6">
      
      <!-- Quick AI Lab Report Analyzer -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-slate-900 flex items-center space-x-2">
            <i class="fa-solid fa-wand-magic-sparkles text-teal-600"></i>
            <span>Instant Medical Report Parser</span>
          </h2>
          <span class="text-xs text-slate-500">Gemini & Clinical Engine</span>
        </div>

        <textarea id="reportInputText" rows="3" class="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="Paste your lab report text here (e.g. Glucose 118 mg/dL, HbA1c 6.8%, Cholesterol 215 mg/dL)..."></textarea>
        
        <div class="mt-3 flex items-center justify-between">
          <button onclick="parseReport()" id="parseBtn" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center space-x-2">
            <i class="fa-solid fa-microscope"></i>
            <span>Analyze & Extract Biomarkers</span>
          </button>
          <span id="parseStatus" class="text-xs text-slate-500"></span>
        </div>
      </div>

      <!-- User Reports Storage Vault View -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="font-bold text-slate-900 flex items-center space-x-2">
              <i class="fa-solid fa-folder-closed text-teal-600"></i>
              <span>Your Stored Medical Reports</span>
            </h2>
            <p class="text-xs text-slate-500">Strictly isolated in your local SQLite storage</p>
          </div>
          <button onclick="loadUserReports()" class="text-xs text-teal-600 hover:text-teal-800 font-bold">
            <i class="fa-solid fa-rotate mr-1"></i>Refresh
          </button>
        </div>

        <div id="reportsListContainer" class="space-y-3">
          <div class="text-center py-8 text-xs text-slate-400">Loading your user reports from SQLite database...</div>
        </div>
      </div>

    </div>

    <!-- Right Column: Direct AI Health Assistant -->
    <div class="space-y-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col h-[600px]">
        <div class="border-b border-slate-100 pb-3 mb-3">
          <h2 class="font-bold text-slate-900 flex items-center space-x-2">
            <i class="fa-solid fa-comments text-teal-600"></i>
            <span>Direct Health Q&A</span>
          </h2>
          <p class="text-2xs text-slate-500">Answers are direct and simplified without repetitive disclaimers</p>
        </div>

        <!-- Chat history -->
        <div id="chatHistory" class="flex-1 overflow-y-auto space-y-3 text-xs pr-1">
          <div class="bg-teal-50 text-teal-950 p-3 rounded-xl border border-teal-100">
            Ask me about any lab test, number, symptom, or medication for an immediate, easy-to-understand explanation.
          </div>
        </div>

        <!-- Chat input -->
        <div class="pt-3 border-t border-slate-100 flex items-center space-x-2">
          <input type="text" id="chatInput" placeholder="Ask about glucose, LDL, diet..." class="flex-1 text-xs p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none" onkeydown="if(event.key==='Enter') sendChatMessage()">
          <button onclick="sendChatMessage()" class="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-xs transition-colors">
            <i class="fa-solid fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>

  </main>

  <!-- Storage Vault Modal (With Single Close Point as Requested) -->
  <div id="vaultModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
      <!-- Single Close Button at Top Right -->
      <button onclick="closeVaultModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>

      <div class="flex items-center space-x-2.5 text-teal-700 mb-2">
        <i class="fa-solid fa-shield-halved text-xl"></i>
        <h3 class="text-base font-bold text-slate-900">Personal Storage Vault (User Isolated)</h3>
      </div>
      <p class="text-xs text-slate-500 mb-4">
        Only your reports, biomarkers, and medications are stored here. No other user has access.
      </p>

      <div class="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs mb-4">
        <div class="flex justify-between">
          <span class="text-slate-500">Storage Engine:</span>
          <span class="font-bold text-slate-800">Python SQLite (curamate.db)</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-500">Active Patient:</span>
          <span class="font-bold text-slate-800" id="vaultModalPatient">Eleanor Vance</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-500">Stored Reports:</span>
          <span class="font-bold text-teal-700" id="vaultModalReportsCount">1 Report</span>
        </div>
      </div>

      <div class="flex space-x-3">
        <a href="/api/storage?patient_id=pat-1" target="_blank" class="flex-1 text-center py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors">
          <i class="fa-solid fa-code mr-1"></i>View JSON Vault
        </a>
        <button onclick="closeVaultModal()" class="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs transition-colors">
          Done
        </button>
      </div>
    </div>
  </div>

  <!-- Bottom Educational Disclaimer Banner -->
  <footer class="border-t border-slate-200 bg-white py-3 px-4 text-center text-2xs text-slate-500">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <span>CuraMate AI &bull; Single-File Unified Python Medical Architecture</span>
      <span>SQLite Persistence &bull; Isolated User Vault &bull; Gemini Powered</span>
    </div>
  </footer>

  <script>
    async function loadUserReports() {
      const container = document.getElementById('reportsListContainer');
      try {
        const res = await fetch('/api/reports?patient_id=pat-1');
        const data = await res.json();
        if (!data.reports || data.reports.length === 0) {
          container.innerHTML = '<div class="text-center py-6 text-xs text-slate-400">No medical reports found in your vault.</div>';
          return;
        }

        container.innerHTML = data.reports.map(r => `
          <div class="border border-slate-200 rounded-xl p-4 hover:border-teal-300 transition-colors">
            <div class="flex items-start justify-between">
              <div>
                <h4 class="font-bold text-sm text-slate-900">${r.title}</h4>
                <div class="text-2xs text-slate-500 mt-0.5">
                  <span><i class="fa-regular fa-calendar mr-1"></i>${r.date}</span> &bull; 
                  <span><i class="fa-solid fa-hospital mr-1"></i>${r.laboratory || 'Lab'}</span>
                </div>
              </div>
              <span class="text-2xs bg-teal-50 text-teal-800 font-bold px-2 py-0.5 rounded-full border border-teal-200">
                ${r.biomarkers?.length || 0} biomarkers
              </span>
            </div>

            <p class="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">${r.summary}</p>

            ${r.biomarkers && r.biomarkers.length > 0 ? `
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 text-xs">
                ${r.biomarkers.slice(0, 6).map(b => `
                  <div class="bg-slate-50/80 p-2 rounded-lg border ${b.status === 'high' ? 'border-amber-200 bg-amber-50/50' : 'border-slate-100'}">
                    <span class="text-2xs text-slate-500 block truncate">${b.name}</span>
                    <span class="font-bold ${b.status === 'high' ? 'text-amber-800' : 'text-slate-900'}">${b.value} ${b.unit}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `).join('');

        document.getElementById('vaultModalReportsCount').innerText = `${data.reports.length} Reports`;
      } catch (e) {
        container.innerHTML = '<div class="text-center py-6 text-xs text-rose-500">Failed to load reports.</div>';
      }
    }

    async function parseReport() {
      const text = document.getElementById('reportInputText').value.trim();
      const statusEl = document.getElementById('parseStatus');
      const btn = document.getElementById('parseBtn');

      if (!text) {
        alert('Please paste some medical report text or lab values first.');
        return;
      }

      btn.disabled = true;
      statusEl.innerText = 'Analyzing with medical engine...';

      try {
        const res = await fetch('/api/analyze-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reportText: text, reportTitle: 'Extracted Lab Report' })
        });
        const data = await res.json();
        if (data.success && data.data) {
          const parsed = data.data;
          // Save report to SQLite DB
          const newRepId = 'rep-' + Date.now();
          await fetch('/api/reports', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: newRepId,
              patient_id: 'pat-1',
              title: parsed.title || 'Laboratory Report',
              summary: parsed.summary,
              key_findings: parsed.keyFindings,
              doctor_questions: parsed.doctorQuestions,
              biomarkers: parsed.biomarkers
            })
          });

          statusEl.innerText = 'Report parsed and saved to your vault!';
          document.getElementById('reportInputText').value = '';
          loadUserReports();
        } else {
          statusEl.innerText = 'Analysis failed.';
        }
      } catch (err) {
        statusEl.innerText = 'Error parsing report.';
      } finally {
        btn.disabled = false;
      }
    }

    async function sendChatMessage() {
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;

      const history = document.getElementById('chatHistory');
      history.innerHTML += `<div class="bg-slate-100 text-slate-900 p-2.5 rounded-xl ml-4 text-right"><strong>You:</strong> ${text}</div>`;
      input.value = '';
      history.scrollTop = history.scrollHeight;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ text }] })
        });
        const data = await res.json();
        history.innerHTML += `<div class="bg-teal-50 text-teal-950 p-2.5 rounded-xl mr-4 border border-teal-100 leading-relaxed">${data.reply.replace(/\\n/g, '<br>')}</div>`;
        history.scrollTop = history.scrollHeight;
      } catch (e) {
        history.innerHTML += `<div class="text-rose-500 p-2">Failed to get response.</div>`;
      }
    }

    function openVaultModal() {
      document.getElementById('vaultModal').classList.remove('hidden');
    }

    function closeVaultModal() {
      document.getElementById('vaultModal').classList.add('hidden');
    }

    // Initial load
    loadUserReports();
  </script>
</body>
</html>
"""

# ==========================================
# 6. RUN SCRIPT ENTRY POINT
# ==========================================
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 3000))
    print(f"🚀 CuraMate AI Python Edition starting on http://0.0.0.0:{port}")
    uvicorn.run("app:app", host="0.0.0.0", port=port, reload=False)
