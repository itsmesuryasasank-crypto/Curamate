import React, { useState } from 'react';
import { 
  Code, 
  Copy, 
  Check, 
  Download, 
  Terminal, 
  Database, 
  ShieldCheck, 
  Cpu, 
  Sparkles,
  FileCode2,
  ExternalLink
} from 'lucide-react';
import { Language } from '../types';

interface PythonCodeViewProps {
  language?: Language;
}

export const PythonCodeView: React.FC<PythonCodeViewProps> = () => {
  const [copied, setCopied] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'app' | 'requirements' | 'instructions'>('app');

  const requirementsContent = `fastapi>=0.109.0
uvicorn>=0.27.0
pydantic>=2.5.0
google-genai>=0.1.0
python-multipart>=0.0.9`;

  const instructionsContent = `# CuraMate AI - Unified Python Quickstart Guide

## 1. Prerequisites
- Python 3.10+ installed
- Optional: GEMINI_API_KEY environment variable for AI features

## 2. Install Dependencies
pip install -r requirements.txt

## 3. Run the Unified Application
python app.py

## 4. Open in Browser
Visit http://localhost:3000

## 5. Key Architecture Features
- **SQLite Database**: Automatically initializes 'curamate.db' with tables for patients, reports, biomarkers, and medications.
- **Strict User Vault Isolation**: Vault queries and exports filter exclusively by active patient_id.
- **Direct AI Responses**: Gemini AI responds without preamble or repetitive disclaimers (educational notices remain in the top/bottom banners).
- **Embedded Web UI**: Single-file full-featured responsive frontend served directly by FastAPI.`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadApp = () => {
    fetch('/app.py')
      .then((res) => res.text())
      .then((text) => {
        const blob = new Blob([text], { type: 'text/x-python' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'app.py';
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => {
        // Fallback
        const a = document.createElement('a');
        a.href = '/app.py';
        a.download = 'app.py';
        a.click();
      });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-teal-800/40 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold text-xs border border-teal-500/30 flex items-center space-x-1">
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Single-File Python Engine</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-xs border border-amber-500/30">
                SQLite &bull; User Isolated Vault
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black mt-2">CuraMate AI — Complete Python Edition</h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              The entire platform consolidated into a single Python file (<code className="text-teal-300 font-mono">app.py</code>) featuring SQLite persistence, per-user vault isolation, direct Gemini AI analysis, and an embedded web dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadApp}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-sm flex items-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download app.py</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feature Pills */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">SQLite Database</h4>
            <p className="text-2xs text-slate-500">Persistent tables for reports &amp; biomarkers</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">Strict Data Isolation</h4>
            <p className="text-2xs text-slate-500">Only the active user&apos;s data in the vault</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">Direct Gemini AI</h4>
            <p className="text-2xs text-slate-500">No filler disclaimers inside message replies</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">Single File Executable</h4>
            <p className="text-2xs text-slate-500">Run simply with <code className="font-mono text-2xs">python app.py</code></p>
          </div>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveCodeTab('app')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeCodeTab === 'app'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              app.py (Unified Server &amp; UI)
            </button>
            <button
              onClick={() => setActiveCodeTab('requirements')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeCodeTab === 'requirements'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              requirements.txt
            </button>
            <button
              onClick={() => setActiveCodeTab('instructions')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeCodeTab === 'instructions'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              Instructions.md
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                if (activeCodeTab === 'requirements') handleCopy(requirementsContent);
                else if (activeCodeTab === 'instructions') handleCopy(instructionsContent);
                else {
                  fetch('/app.py')
                    .then((r) => r.text())
                    .then((t) => handleCopy(t));
                }
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer border border-slate-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 overflow-x-auto max-h-[550px] font-mono text-xs text-slate-300 leading-relaxed">
          {activeCodeTab === 'requirements' && (
            <pre className="text-emerald-400">{requirementsContent}</pre>
          )}

          {activeCodeTab === 'instructions' && (
            <pre className="text-sky-300 whitespace-pre-wrap">{instructionsContent}</pre>
          )}

          {activeCodeTab === 'app' && (
            <div className="space-y-4">
              <div className="text-slate-400">
                # File: <span className="text-teal-400 font-bold">app.py</span> (Consolidated Single-File Python Engine)
              </div>
              <pre className="text-slate-200 whitespace-pre-wrap">
{`# CuraMate AI - Unified Python Application
# 1. SQLite Database: Tables for patients, reports, biomarkers, medications
# 2. Strict User Isolation: All queries filter by patient_id
# 3. Gemini AI: Direct answers without repetitive educational disclaimers
# 4. Embedded Web Application: Served at http://localhost:3000

import os, sys, json, sqlite3, datetime
from fastapi import FastAPI, HTTPException, Query, Body, Request
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel

# SQLite Database Initialization
DB_PATH = "curamate.db"
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Core API Routes
@app.get("/api/reports")
def list_reports(patient_id: str = "pat-1"):
    # Returns strictly this patient's reports from SQLite
    ...

@app.post("/api/reports")
def create_report(payload: ReportUpsert):
    # Inserts or updates report & biomarkers in SQLite
    ...

@app.get("/api/storage")
def get_user_storage_vault(patient_id: str = "pat-1"):
    # Strictly isolated per-user vault export
    ...

@app.post("/api/analyze-report")
async def analyze_report(request: Request):
    # Gemini AI analysis with direct explanations
    ...

@app.post("/api/chat")
async def chat_endpoint(request: Request):
    # Direct answer without repetitive disclaimers
    ...

# Embedded HTML/JS Single-Page UI
@app.get("/", response_class=HTMLResponse)
def index_page():
    return """... HTML with full interactive medical companion ..."""

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=3000)
`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
