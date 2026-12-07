import React, { useState } from 'react';
import { Smartphone, Download, Check, X, QrCode, Sparkles, ExternalLink, ShieldCheck, HelpCircle } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { Language } from '../types';
import { getTranslation } from '../i18n/translations';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose, language = 'en' }) => {
  const t = getTranslation(language);
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<'direct' | 'twa' | 'instructions'>('direct');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://curamate-ai.web.app';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center border border-white/20">
              <Smartphone className="w-5 h-5 text-teal-200" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{t.androidModalTitle}</h3>
              <p className="text-xs text-teal-100">{t.portalSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 space-x-4">
          <button
            onClick={() => setActiveTab('direct')}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'direct'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>1-Click Android App Install</span>
          </button>
          <button
            onClick={() => setActiveTab('twa')}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'twa'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate APK / AAB</span>
          </button>
          <button
            onClick={() => setActiveTab('instructions')}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'instructions'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Chrome / Browser Steps</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-700 text-xs">
          {activeTab === 'direct' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-teal-900 text-sm">Official Android PWA Architecture</h4>
                  <p className="text-teal-800 leading-relaxed">
                    Modern Android systems natively install PWAs as real applications with high-resolution icons, standalone full-screen windowing, offline asset caching, and microphone/camera hardware integration.
                  </p>
                </div>
              </div>

              {isInstalled ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5" />
                  </div>
                  <h5 className="font-bold text-emerald-900">App is Already Installed!</h5>
                  <p className="text-emerald-700 text-2xs">
                    You are currently running CuraMate AI in native standalone mode.
                  </p>
                </div>
              ) : isInstallable ? (
                <div className="text-center p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <p className="font-semibold text-slate-800">
                    Your browser supports instant 1-tap installation right now:
                  </p>
                  <button
                    onClick={async () => {
                      const res = await install();
                      if (res) onClose();
                    }}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-md shadow-teal-600/20 cursor-pointer transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install CuraMate on this Device</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <h5 className="font-bold text-slate-900 flex items-center space-x-2">
                    <span>📱 How to install directly on your Android phone:</span>
                  </h5>
                  <ol className="list-decimal list-inside space-y-2 text-slate-600 leading-relaxed pl-1">
                    <li>
                      Open this URL in Google Chrome on your Android phone:
                      <div className="mt-1.5 flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200">
                        <input
                          type="text"
                          readOnly
                          value={appUrl}
                          className="flex-1 bg-transparent font-mono text-2xs text-slate-700 select-all"
                        />
                        <button
                          onClick={handleCopyLink}
                          className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-700 text-white font-bold text-2xs flex items-center space-x-1 cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
                          <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </li>
                    <li>
                      Tap the <strong>three dots menu (⋮)</strong> at the top right of Chrome.
                    </li>
                    <li>
                      Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                    </li>
                    <li>
                      CuraMate will immediately install onto your Android app drawer with its own app icon and splash screen.
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {activeTab === 'twa' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
                <div className="flex items-center space-x-2 text-indigo-900 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Build Native APK / Google Play Package</span>
                </div>
                <p className="text-indigo-800 leading-relaxed text-2xs">
                  Because this application is configured with a fully compliant Web App Manifest and Service Worker, you can generate a signed native Android APK or Play Store package (`.aab`) in seconds using Google's official Bubblewrap CLI or PWABuilder.
                </p>
              </div>

              <div className="space-y-3">
                <h5 className="font-bold text-slate-900">Option 1: 1-Click APK via PWABuilder (No Coding Required)</h5>
                <p className="text-slate-600">
                  Microsoft & Google's free PWABuilder tool converts any compliant PWA into a downloadable Android APK:
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <p className="text-2xs font-semibold text-slate-700">1. Go to <a href="https://www.pwabuilder.com" target="_blank" rel="noreferrer" className="text-teal-600 underline font-bold">PWABuilder.com</a></p>
                  <p className="text-2xs font-semibold text-slate-700">2. Enter your app URL:</p>
                  <code className="block bg-slate-900 text-teal-400 p-2 rounded text-2xs select-all break-all">
                    {appUrl}
                  </code>
                  <p className="text-2xs font-semibold text-slate-700">3. Click <strong>Package For Stores</strong> &rarr; Select <strong>Android</strong> &rarr; Download your APK or AAB bundle.</p>
                </div>

                <h5 className="font-bold text-slate-900 pt-2">Option 2: Using Bubblewrap CLI (Command Line)</h5>
                <pre className="bg-slate-900 text-teal-300 p-3 rounded-xl text-2xs overflow-x-auto leading-relaxed">
{`# 1. Install Google's official Bubblewrap CLI
npm install -g @bubblewrap/cli

# 2. Initialize project from your live manifest
bubblewrap init --manifest=${appUrl}/manifest.webmanifest

# 3. Build signed Android APK
bubblewrap build`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <h5 className="font-bold text-slate-900">Chrome on Android:</h5>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-slate-700">
                  <p>1. Open Chrome and navigate to the application URL.</p>
                  <p>2. Tap the ⋮ icon on top-right corner.</p>
                  <p>3. Tap <strong>"Install app"</strong> (or "Add to Home screen").</p>
                  <p>4. Accept the prompt — Android will install it just like an app from Google Play.</p>
                </div>

                <h5 className="font-bold text-slate-900 pt-2">Samsung Internet:</h5>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-slate-700">
                  <p>1. Open Samsung Internet.</p>
                  <p>2. Notice the download/install icon in the address bar or bottom menu.</p>
                  <p>3. Tap <strong>Install app</strong>.</p>
                </div>

                <h5 className="font-bold text-slate-900 pt-2">iOS Safari (iPhone / iPad):</h5>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-slate-700">
                  <p>1. Open in Safari &rarr; Tap the <strong>Share</strong> button (square with arrow).</p>
                  <p>2. Scroll down &rarr; Tap <strong>Add to Home Screen</strong> &rarr; Tap <strong>Add</strong>.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-2xs text-slate-500">
            <Smartphone className="w-3.5 h-3.5 text-teal-600" />
            <span>PWA & Android WebAPK Compliant</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs cursor-pointer transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
