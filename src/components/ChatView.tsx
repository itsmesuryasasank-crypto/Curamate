import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Copy, 
  Check, 
  Volume2, 
  VolumeX,
  ShieldCheck, 
  AlertCircle,
  FileText,
  Pill,
  RefreshCw,
  Paperclip,
  FileUp,
  X,
  Image as ImageIcon,
  FileSpreadsheet,
  Square,
  Mic,
  MicOff,
  Sliders,
  FolderPlus,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  CheckCircle2,
  Download,
  Camera,
  Loader2
} from 'lucide-react';
import { 
  ChatMessage, 
  ChatAttachment, 
  PatientProfile, 
  MedicalReport, 
  Medication, 
  Language, 
  AIVoiceConfig 
} from '../types';
import { getTranslation } from '../i18n/translations';
import { 
  VOICE_PERSONAS, 
  loadVoiceConfig, 
  speakWithConfig, 
  stopSpeech, 
  isSpeechSupported 
} from '../utils/voiceManager';
import { VoiceSettingsModal, ReportCameraModal } from './HealthModals';

interface ChatViewProps {
  patient: PatientProfile;
  reports: MedicalReport[];
  medications: Medication[];
  language: Language;
  onAddReport?: (report: MedicalReport) => void;
  onNavigate?: (tab: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  patient,
  reports,
  medications,
  language,
  onAddReport,
  onNavigate,
}) => {
  const t = getTranslation(language);

  const getGreeting = (lang: Language, name: string) => {
    switch (lang) {
      case 'ml':
        return `നമസ്കാരം ${name}! നിങ്ങളുടെ ലാബ് റിപ്പോർട്ടുകൾ, മരുന്നുകൾ, അല്ലെങ്കിൽ ലക്ഷണങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക—ഞാൻ ലളിതമായി വിശദീകരിച്ചു തരാം.`;
      case 'hi':
        return `नमस्ते ${name}! अपनी लैब रिपोर्ट, दवाओं या लक्षणों के बारे में कोई भी प्रश्न पूछें—मैं आपको सरल और स्पष्ट उत्तर दूंगा।`;
      case 'te':
        return `నమస్కారం ${name}! మీ ల్యాబ్ రిపోర్టులు, మందులు లేదా లక్షణాల గురించి ఏదైనా ప్రశ్న అడగండి—నేను స్పష్టమైన సమాధానం ఇస్తాను.`;
      case 'fr':
        return `Bonjour ${name} ! Posez-moi vos questions sur vos analyses ou médicaments—je vous répondrai simplement.`;
      case 'de':
        return `Hallo ${name}! Stellen Sie Fragen zu Ihren Laborberichten oder Medikamenten—ich helfe Ihnen verständlich weiter.`;
      default:
        return `Hi ${name}! Ask me any question about your lab reports, medicines, or symptoms—or attach a report below—and I'll give you a direct, easy-to-understand answer.`;
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      sender: 'assistant',
      text: getGreeting(language, patient.name),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceConfig, setVoiceConfig] = useState<AIVoiceConfig>(loadVoiceConfig);
  const [showVaultPicker, setShowVaultPicker] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [savedReportIds, setSavedReportIds] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const activePersona = VOICE_PERSONAS.find((p) => p.id === voiceConfig.personaId) || VOICE_PERSONAS[0];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'ml' ? 'ml-IN' : language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : language === 'fr' ? 'fr-FR' : language === 'de' ? 'de-DE' : 'en-US';

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInputPrompt((prev) => {
            // If empty or appending
            return transcript;
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission was denied. Please allow microphone access in your browser or Android settings.');
        } else if (event.error !== 'no-speech') {
          setSpeechError(`Voice input error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopSpeech();
    };
  }, [language]);

  const toggleListening = () => {
    setSpeechError(null);
    const SpeechRecognition =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or an Android Webview.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (err) {
        console.error(err);
      }
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setIsListening(false);
      }
    }
  };

  const samplePrompts = [
    'Explain my HbA1c and blood sugar in simple words',
    'Can I take Metformin, Lisinopril, and Atorvastatin together?',
    'What everyday foods help lower LDL cholesterol?',
    'Give me 4 simple questions to ask my doctor',
    'Is Ibuprofen safe with blood pressure medicine?',
  ];

  // Helper to read file to Base64 data URL
  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Helper to read file as text
  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  // Process raw files added via file input or drag-and-drop
  const handleProcessFiles = async (files: FileList | File[]) => {
    const newAttachments: ChatAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
      const isText = file.type.startsWith('text/') || file.name.endsWith('.csv') || file.name.endsWith('.json');

      try {
        let dataUrl: string | undefined;
        let textContent: string | undefined;

        if (isImage || isPdf) {
          dataUrl = await readFileAsDataUrl(file);
        }
        
        if (isText) {
          textContent = await readFileAsText(file);
        }

        newAttachments.push({
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: file.name,
          type: file.type || (isPdf ? 'application/pdf' : 'text/plain'),
          size: file.size,
          dataUrl,
          textContent,
          thumbnailUrl: isImage ? dataUrl : undefined,
        });
      } catch (err) {
        console.error('Failed to read file:', file.name, err);
      }
    }

    if (newAttachments.length > 0) {
      setPendingAttachments((prev) => [...prev, ...newAttachments]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFiles(e.target.files);
      e.target.value = ''; // Reset input
    }
  };

  // Attach an existing report from the patient's Health Vault
  const handleAttachVaultReport = (report: MedicalReport) => {
    const reportText = `Report: ${report.title} (${report.date})
Laboratory: ${report.laboratory || 'Clinical Lab'}
Doctor: ${report.doctorName || 'Primary Physician'}
Summary: ${report.summary}
Key Findings: ${report.keyFindings.join(', ')}
Biomarkers:
${report.biomarkers.map((b) => `- ${b.name}: ${b.value} ${b.unit} (Status: ${b.status}, Ref: ${b.referenceRange.min}-${b.referenceRange.max} ${b.unit})`).join('\n')}`;

    const vaultAttachment: ChatAttachment = {
      id: `vault-att-${Date.now()}`,
      name: `${report.title} (${report.date})`,
      type: 'vault-report',
      size: reportText.length,
      textContent: reportText,
      isExistingVaultReport: true,
      vaultReportId: report.id,
    };

    setPendingAttachments((prev) => [...prev, vaultAttachment]);
    setShowVaultPicker(false);
  };

  const handleRemoveAttachment = (id: string) => {
    setPendingAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFiles(e.dataTransfer.files);
    }
  };

  // Send Message
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : inputPrompt;
    if ((!textToSend.trim() && pendingAttachments.length === 0) || isLoading) return;

    // If text is empty but user attached a file, generate intuitive prompt
    const finalPrompt = textToSend.trim() || 
      (pendingAttachments.length > 0 
        ? `Please analyze this attached medical report (${pendingAttachments.map((a) => a.name).join(', ')}) in detail. Highlight any out-of-range biomarkers, explain clinical significance, and provide recommendations.` 
        : '');

    const currentAttachments = [...pendingAttachments];

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: finalPrompt,
      attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!customText) setInputPrompt('');
    setPendingAttachments([]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          patientProfile: patient,
          recentReports: reports.slice(0, 3),
          activeMedications: medications,
          language,
          attachments: currentAttachments,
        }),
      });

      const resData = await response.json();
      const replyText = resData.reply || 'I analyzed your request based on your health context.';
      const extractedReport = resData.extractedReport;

      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        extractedReport,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Auto-speak if enabled
      if (voiceConfig.autoSpeak && isSpeechSupported()) {
        handleSpeak(replyText, assistantMessage.id);
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: 'I encountered an issue processing your query or report. Please check the file format or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Text-to-Speech Handler
  const handleSpeak = (text: string, messageId: string) => {
    if (!isSpeechSupported()) return;

    if (isSpeakingId === messageId) {
      stopSpeech();
      setIsSpeakingId(null);
      if (cancelSpeechRef.current) {
        cancelSpeechRef.current();
        cancelSpeechRef.current = null;
      }
      return;
    }

    stopSpeech();
    setIsSpeakingId(messageId);

    const cancel = speakWithConfig(
      text,
      voiceConfig,
      () => setIsSpeakingId(messageId),
      () => setIsSpeakingId(null),
      () => setIsSpeakingId(null)
    );

    cancelSpeechRef.current = cancel;
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Save extracted report to vault
  const handleSaveExtractedReport = (extracted: Partial<MedicalReport>, msgId: string) => {
    if (!onAddReport) return;

    const fullReport: MedicalReport = {
      id: `rep-chat-${Date.now()}`,
      patientId: patient.id,
      title: extracted.title || 'Laboratory Report Analysis',
      date: extracted.date || new Date().toISOString().split('T')[0],
      laboratory: extracted.laboratory || 'Uploaded Clinical Document',
      doctorName: extracted.doctorName || 'Attending Physician',
      reportType: (extracted.reportType as any) || 'Comprehensive Metabolic',
      summary: extracted.summary || 'Laboratory test report extracted and reviewed with CuraMate AI.',
      keyFindings: extracted.keyFindings || ['Biomarker levels extracted via AI clinical consultation.'],
      doctorQuestions: extracted.doctorQuestions || [
        'How do these results compare with my previous baseline tests?',
        'Do any flagged parameters warrant medication adjustments?'
      ],
      biomarkers: (extracted.biomarkers || []).map((b, idx) => ({
        id: b.id || `bm-chat-${idx}-${Date.now()}`,
        name: b.name || 'Biomarker',
        category: (b.category as any) || 'Metabolic & Glucose',
        value: typeof b.value === 'number' ? b.value : parseFloat(b.value as any) || 0,
        unit: b.unit || '',
        referenceRange: b.referenceRange || { min: 70, max: 100 },
        status: b.status || 'normal',
        clinicalMeaning: b.clinicalMeaning || 'Analyzed parameter.',
        dietaryAdvice: b.dietaryAdvice,
        lifestyleTip: b.lifestyleTip,
      })),
      notes: 'Imported from CuraMate AI Chat consultation.',
      tags: ['Chat-Extracted', 'Health-Vault'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onAddReport(fullReport);
    setSavedReportIds((prev) => [...prev, msgId]);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div 
      className={`flex flex-col h-[calc(100vh-12rem)] min-h-[550px] bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden relative ${
        isDraggingOver ? 'ring-2 ring-teal-500 bg-teal-50/10' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden file input for report attachments */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".pdf,image/png,image/jpeg,image/webp,.txt,.csv,.json"
        multiple
        className="hidden"
      />

      {/* Drag & Drop Visual Overlay */}
      {isDraggingOver && (
        <div className="absolute inset-0 z-40 bg-teal-900/60 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 animate-in fade-in duration-150">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mb-4 border border-white/30 animate-bounce">
            <FileUp className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-bold">{t.dropFilesHere}</h3>
          <p className="text-xs text-teal-100 mt-1 max-w-sm text-center">
            Upload PDF test results, lab printout photos, or laboratory data files to analyze directly with CuraMate AI.
          </p>
        </div>
      )}

      {/* Chat Top Banner with Static Context & Educational Info */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-900">{t.chatAssistantTitle}</span>
                <span className="flex items-center space-x-1 text-2xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-teal-600" />
                  <span>{t.chatDirectMode}</span>
                </span>
              </div>
              <p className="text-2xs text-slate-500">
                Profile: {patient.name} • Conditions: {patient.chronicConditions.join(', ') || 'None'} • Meds: {medications.map((m) => m.name).join(', ') || 'None'}
              </p>
            </div>
          </div>

          {/* Action Controls: Voice Persona Selector & Chat Reset */}
          <div className="flex items-center space-x-2">
            {/* AI Voice Selector Chip */}
            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-teal-400 hover:bg-teal-50/60 text-slate-700 hover:text-teal-900 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              title="Change AI Voice Persona & Speed"
            >
              <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${activePersona.avatarColor} shrink-0`} />
              <span className="hidden sm:inline text-2xs text-slate-400">Voice:</span>
              <span className="text-2xs font-bold">{activePersona.name}</span>
              <Sliders className="w-3 h-3 text-slate-400" />
            </button>

            {/* Reset Chat Button */}
            <button
              onClick={() => {
                stopSpeech();
                setIsSpeakingId(null);
                setPendingAttachments([]);
                setMessages([
                  {
                    id: `reset-${Date.now()}`,
                    sender: 'assistant',
                    text: getGreeting(language, patient.name),
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ]);
              }}
              className="text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-200/60 text-xs flex items-center space-x-1 cursor-pointer transition-colors"
              title={t.clearConversation}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-2xs">Reset</span>
            </button>
          </div>
        </div>

        {/* Static Top Educational Notice Banner */}
        <div className="flex items-center space-x-1.5 text-2xs text-teal-900 bg-teal-50/80 border border-teal-200/70 rounded-lg px-2.5 py-1">
          <AlertCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>
            <strong>Educational Info:</strong> Answers are simplified for easy understanding and educational reference only. Always consult your doctor for medical diagnosis or treatment.
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30">
        {messages.map((msg) => {
          const isAi = msg.sender === 'assistant';
          const isThisSpeaking = isSpeakingId === msg.id;
          const isSaved = savedReportIds.includes(msg.id);

          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${isAi ? '' : 'flex-row-reverse space-x-reverse'}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                  isAi 
                    ? `bg-gradient-to-br ${activePersona.avatarColor} text-white shadow-xs` 
                    : 'bg-slate-800 text-white'
                }`}
              >
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-2xl ${isAi ? 'text-left' : 'text-right'}`}>
                {/* Render Attached Files if present */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className={`mb-2 flex flex-wrap gap-2 ${isAi ? 'justify-start' : 'justify-end'}`}>
                    {msg.attachments.map((att) => (
                      <div
                        key={att.id}
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs shadow-2xs ${
                          isAi
                            ? 'bg-white border-slate-200 text-slate-800'
                            : 'bg-teal-700/80 border-teal-600 text-white'
                        }`}
                      >
                        {att.thumbnailUrl ? (
                          <img
                            src={att.thumbnailUrl}
                            alt={att.name}
                            className="w-5 h-5 rounded-md object-cover border border-slate-200"
                          />
                        ) : att.type.includes('pdf') ? (
                          <FileText className="w-4 h-4 text-rose-400" />
                        ) : att.isExistingVaultReport ? (
                          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <FileText className="w-4 h-4 text-sky-400" />
                        )}
                        <span className="font-semibold text-2xs truncate max-w-[160px]">
                          {att.name}
                        </span>
                        <span className="text-3xs opacity-75">
                          ({formatFileSize(att.size)})
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Bubble Container */}
                <div
                  className={`inline-block p-4 rounded-2xl text-xs leading-relaxed ${
                    isAi
                      ? 'bg-white text-slate-800 border border-slate-200 shadow-2xs'
                      : 'bg-teal-600 text-white shadow-xs'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>

                  {/* If the message contains an extracted lab report, render an interactive Vault Import Card */}
                  {isAi && msg.extractedReport && (
                    <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 bg-teal-50/40 -mx-4 -mb-4 p-4 rounded-b-2xl border-t">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-md bg-teal-600 text-white flex items-center justify-center">
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">
                              {msg.extractedReport.title || 'Extracted Laboratory Report'}
                            </span>
                            <span className="text-2xs text-teal-800 font-medium">
                              {msg.extractedReport.biomarkers?.length || 0} biomarkers identified • Date: {msg.extractedReport.date || 'Today'}
                            </span>
                          </div>
                        </div>

                        {onAddReport && (
                          <button
                            type="button"
                            onClick={() => handleSaveExtractedReport(msg.extractedReport!, msg.id)}
                            disabled={isSaved}
                            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-xs'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{t.storedInVault}</span>
                              </>
                            ) : (
                              <>
                                <FolderPlus className="w-3.5 h-3.5" />
                                <span>{t.saveToVault}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Biomarkers Highlights Pills */}
                      {msg.extractedReport.biomarkers && msg.extractedReport.biomarkers.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {msg.extractedReport.biomarkers.slice(0, 6).map((bm, bIdx) => (
                            <span
                              key={bIdx}
                              className={`text-2xs font-semibold px-2 py-0.5 rounded-md border ${
                                bm.status === 'high' || bm.status === 'critical'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : bm.status === 'low'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {bm.name}: {bm.value} {bm.unit} ({bm.status?.toUpperCase()})
                            </span>
                          ))}
                          {msg.extractedReport.biomarkers.length > 6 && (
                            <span className="text-2xs text-slate-500 font-medium self-center">
                              +{msg.extractedReport.biomarkers.length - 6} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Jump to Reports Vault Action */}
                      {isSaved && onNavigate && (
                        <div className="mt-2.5 flex items-center justify-between text-2xs pt-2 border-t border-teal-100">
                          <span className="text-slate-500">Report added to your records.</span>
                          <button
                            type="button"
                            onClick={() => onNavigate('reports')}
                            className="text-teal-700 hover:text-teal-900 font-bold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <span>Open in Reports Tab</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bubble Footer Actions */}
                <div className={`mt-1.5 flex items-center space-x-2 text-2xs text-slate-400 ${isAi ? '' : 'justify-end'}`}>
                  <span>{msg.timestamp}</span>
                  {isAi && (
                    <>
                      <span>•</span>
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="hover:text-slate-600 flex items-center space-x-0.5 cursor-pointer"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-teal-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => handleSpeak(msg.text, msg.id)}
                        className={`hover:text-slate-600 flex items-center space-x-1 cursor-pointer ${
                          isThisSpeaking ? 'text-teal-600 font-bold animate-pulse' : ''
                        }`}
                        title={isThisSpeaking ? 'Stop playback' : `Speak in ${activePersona.name}'s voice`}
                      >
                        {isThisSpeaking ? (
                          <>
                            <Square className="w-3 h-3 fill-teal-600 text-teal-600" />
                            <span>Stop Voice</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3 text-teal-600" />
                            <span>Voice ({activePersona.name.split(' ')[1] || 'AI'})</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${activePersona.avatarColor} text-white flex items-center justify-center shrink-0 shadow-xs`}>
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-2xs flex items-center space-x-2.5">
              <Sparkles className="w-4 h-4 text-teal-600 animate-spin" />
              <div className="space-y-0.5">
                <span className="text-xs text-slate-800 font-semibold block">
                  {pendingAttachments.length > 0 
                    ? 'CuraMate AI is parsing your attached medical report...' 
                    : 'CuraMate AI is consulting clinical guidelines & your health vault...'}
                </span>
                <span className="text-2xs text-slate-500">
                  Verifying test intervals against {patient.name}'s profile.
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="px-4 py-2 border-t border-slate-100 bg-white overflow-x-auto scrollbar-none flex space-x-2 shrink-0">
        <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider self-center shrink-0">
          Suggested:
        </span>
        {samplePrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="text-2xs font-medium bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-700 px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors border border-slate-200 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Pending Attachments Preview Bar */}
      {pendingAttachments.length > 0 && (
        <div className="px-4 py-2.5 bg-teal-50/60 border-t border-teal-100 flex flex-wrap items-center gap-2">
          <span className="text-2xs font-bold text-teal-900 flex items-center space-x-1">
            <Paperclip className="w-3 h-3 text-teal-600" />
            <span>Attached Reports ({pendingAttachments.length}):</span>
          </span>
          {pendingAttachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center space-x-1.5 bg-white border border-teal-200 px-2.5 py-1 rounded-lg text-xs shadow-2xs text-slate-800"
            >
              {att.thumbnailUrl ? (
                <img
                  src={att.thumbnailUrl}
                  alt={att.name}
                  className="w-4 h-4 rounded-xs object-cover"
                />
              ) : att.type.includes('pdf') ? (
                <FileText className="w-3.5 h-3.5 text-rose-500" />
              ) : att.isExistingVaultReport ? (
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-sky-500" />
              )}
              <span className="text-2xs font-semibold max-w-[180px] truncate">
                {att.name}
              </span>
              <span className="text-3xs text-slate-400">
                ({formatFileSize(att.size)})
              </span>
              <button
                type="button"
                onClick={() => handleRemoveAttachment(att.id)}
                className="text-slate-400 hover:text-rose-600 p-0.5 ml-1 rounded-sm cursor-pointer"
                title="Remove attachment"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setPendingAttachments([])}
            className="text-2xs text-slate-400 hover:text-rose-600 underline ml-auto cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Input Form Bar */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          {/* Attach Report File Button (Native picker: PDF, Image, Text) */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 rounded-xl transition-colors cursor-pointer shrink-0"
            title="Attach Medical Report File (PDF, Image, Scan, TXT, CSV)"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Scan Report Directly with Camera */}
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className="p-2.5 text-teal-600 hover:text-teal-800 hover:bg-teal-50 border border-teal-200 bg-teal-50/50 rounded-xl transition-colors cursor-pointer shrink-0"
            title="Scan / Take Photo of Medical Report with Camera"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* Attach Past Report from Vault Popover Toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowVaultPicker(!showVaultPicker)}
              className="p-2.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center space-x-1"
              title="Attach Saved Report from Health Vault"
            >
              <FolderPlus className="w-4 h-4 text-teal-600" />
            </button>

            {/* Vault Report Picker Dropdown */}
            {showVaultPicker && (
              <div className="absolute bottom-full mb-2 left-0 w-72 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-30 animate-in fade-in">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 px-1">
                  <span className="text-2xs font-bold text-slate-800 uppercase tracking-wider">
                    Select Past Report from Vault
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowVaultPicker(false)}
                    className="text-slate-400 hover:text-slate-600 text-xs"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-1.5 max-h-48 overflow-y-auto space-y-1">
                  {reports.map((rep) => (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => handleAttachVaultReport(rep)}
                      className="w-full text-left p-2 rounded-lg hover:bg-teal-50 hover:border-teal-200 border border-transparent transition-all text-xs cursor-pointer flex flex-col"
                    >
                      <span className="font-semibold text-slate-800 truncate">{rep.title}</span>
                      <span className="text-2xs text-slate-400">
                        {rep.date} • {rep.biomarkers.length} biomarkers
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Text Input */}
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder={
              isListening
                ? t.listeningPlaceholder
                : pendingAttachments.length > 0
                ? `Ask CuraMate about ${pendingAttachments[0].name}...`
                : t.chatPlaceholder
            }
            disabled={isLoading}
            className={`flex-1 border rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500 transition-all ${
              isListening ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400 placeholder:text-rose-600 font-medium' : 'bg-slate-50 border-slate-200'
            }`}
          />

          {/* Voice to Text Microphone Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-xl transition-all cursor-pointer shrink-0 flex items-center justify-center ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md animate-pulse ring-2 ring-rose-400 ring-offset-1'
                : 'bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 border border-slate-200'
            }`}
            title={isListening ? 'Stop listening (Recording active)' : t.voiceMicTooltip}
          >
            {isListening ? (
              <MicOff className="w-4 h-4 text-white" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={isLoading || (!inputPrompt.trim() && pendingAttachments.length === 0)}
            className="p-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
            title={t.sendMessage}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Speech Error Banner if permission or unsupported */}
        {speechError && (
          <div className="mt-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-2xs text-rose-700 flex items-center justify-between">
            <span>{speechError}</span>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-rose-500 hover:text-rose-800 font-bold ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Clinical Disclaimer */}
        <div className="mt-1.5 flex items-center justify-center space-x-1 text-2xs text-slate-400">
          <AlertCircle className="w-3 h-3 text-slate-400 shrink-0" />
          <span>
            Educational medical assistant for college AI project. Does not replace in-person physician diagnosis or prescription.
          </span>
        </div>
      </div>

      {/* AI Voice Persona Customization Modal */}
      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        currentConfig={voiceConfig}
        onSaveConfig={(newConfig) => setVoiceConfig(newConfig)}
      />

      {/* Camera Capture Modal */}
      <ReportCameraModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        defaultAction="attach-chat"
        contextTitle="Scan Medical Report with Camera"
        onCapturePhoto={(photoDataUrl) => {
          const newAtt: ChatAttachment = {
            id: `att-cam-${Date.now()}`,
            name: `Camera_Report_Scan_${new Date().toLocaleTimeString().replace(/:/g, '-')}.jpg`,
            type: 'image/jpeg',
            size: Math.round((photoDataUrl.length * 3) / 4),
            dataUrl: photoDataUrl,
            thumbnailUrl: photoDataUrl,
          };
          setPendingAttachments((prev) => [...prev, newAtt]);
          if (!inputPrompt.trim()) {
            setInputPrompt('Please analyze and explain this physical medical report I just captured with my camera:');
          }
        }}
      />
    </div>
  );
};
