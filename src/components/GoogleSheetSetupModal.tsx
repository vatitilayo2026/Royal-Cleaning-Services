import React, { useState } from 'react';
import {
  GOOGLE_APPS_SCRIPT_CODE,
  getStoredWebhookUrl,
  setStoredWebhookUrl,
  sendSyncToGoogleSheet,
} from '../lib/googleAppsScriptCode';
import { ServiceRequest, CleaningService, PaymentRecord, UserProfile } from '../types';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  FileSpreadsheet,
  HelpCircle,
  ShieldCheck,
  Layers,
  AlertCircle,
  Link2,
} from 'lucide-react';

interface GoogleSheetSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: ServiceRequest[];
  services: CleaningService[];
  customers: UserProfile[];
  payments: PaymentRecord[];
  onSyncSuccess?: () => void;
}

export const GoogleSheetSetupModal: React.FC<GoogleSheetSetupModalProps> = ({
  isOpen,
  onClose,
  requests,
  services,
  customers,
  payments,
  onSyncSuccess,
}) => {
  const [webhookUrl, setWebhookUrl] = useState<string>(getStoredWebhookUrl());
  const [copiedCode, setCopiedCode] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    syncedAt?: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 3000);
    } catch {
      // fallback
    }
  };

  const handleSaveUrl = (url: string) => {
    setWebhookUrl(url);
    setStoredWebhookUrl(url);
  };

  const handleTestAndSync = async () => {
    if (!webhookUrl.trim()) {
      setTestResult({
        success: false,
        message: 'Please paste your deployed Google Apps Script Web App URL first.',
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      handleSaveUrl(webhookUrl);
      const res = await sendSyncToGoogleSheet(webhookUrl.trim(), {
        requests,
        services,
        customers,
        payments,
      });

      setTestResult({
        success: res.success,
        message: res.message,
        syncedAt: new Date().toLocaleTimeString(),
      });

      if (res.success && onSyncSuccess) {
        onSyncSuccess();
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || 'Error communicating with Google Apps Script',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1E22]/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 bg-white rounded-2xl shadow-2xl border border-[#E5E2D8] overflow-hidden">
        {/* Header */}
        <div className="bg-[#1C1E22] text-white p-6 flex items-start justify-between border-b border-[#2A2D33]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0 border border-[#FFD500]/30">
              <FileSpreadsheet className="w-6 h-6 text-[#FFD500]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-bold text-white font-display">
                  Google Sheet Apps Script Setup
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFD500]/20 text-[#FFD500] border border-[#FFD500]/40">
                  Step-by-Step Guide
                </span>
              </div>
              <p className="text-xs text-stone-300 mt-1">
                Deploy the Royal Cleaning webhook to automatically sync all 5 sheets in your Google Sheet
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Step 1 & Code Copy */}
          <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E5E2D8] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#1C1E22] text-[#FFD500] text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h4 className="text-sm font-bold text-[#1C1E22]">
                  Copy the Google Apps Script Code (`Code.gs`)
                </h4>
              </div>

              <button
                id="btn-copy-apps-script"
                onClick={handleCopyCode}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                  copiedCode
                    ? 'bg-[#F2C900] text-[#1C1E22]'
                    : 'bg-[#1C1E22] hover:bg-[#111215] text-white'
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Code Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#FFD500]" />
                    <span>Copy Script Code</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-stone-600">
              This production-tested script formats 5 sheets with Royal Cleaning Charcoal headers, currency formatting (₦), and auto-updates bookings, services, customers, payments, and KPI metrics.
            </p>

            <div className="relative">
              <pre className="max-h-36 overflow-y-auto p-3 rounded-lg bg-[#111215] text-stone-200 text-[11px] font-mono leading-relaxed border border-[#2A2D33]">
                {GOOGLE_APPS_SCRIPT_CODE.substring(0, 750)}... (click "Copy Script Code" for full script)
              </pre>
            </div>
          </div>

          {/* Steps 2-4: Deployment Instructions */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#1C1E22] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#7A6600]" />
              <span>Deployment Steps in Google Sheets</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-[#E5E2D8] bg-white space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#1C1E22]">
                  <span className="w-5 h-5 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] text-[10px] flex items-center justify-center font-black">
                    2
                  </span>
                  <span>Open Google Sheets</span>
                </div>
                <p className="text-stone-600 text-[11px] leading-relaxed">
                  Go to <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-[#7A6600] font-bold underline inline-flex items-center gap-0.5">sheets.new <ExternalLink className="w-2.5 h-2.5" /></a> to create a new sheet or open your existing workbook.
                </p>
                <p className="text-stone-600 text-[11px]">
                  Click <strong>Extensions</strong> → <strong>Apps Script</strong> in the top menu.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E5E2D8] bg-white space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#1C1E22]">
                  <span className="w-5 h-5 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] text-[10px] flex items-center justify-center font-black">
                    3
                  </span>
                  <span>Paste & Save</span>
                </div>
                <p className="text-stone-600 text-[11px] leading-relaxed">
                  In the Apps Script editor, delete any existing text inside <strong>Code.gs</strong>, paste the copied script, and press <strong>Ctrl+S</strong> (or Cmd+S) to save.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E5E2D8] bg-white space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#1C1E22]">
                  <span className="w-5 h-5 rounded-full bg-[#FFF4B2] text-[#1C1E22] border border-[#F5D949] text-[10px] flex items-center justify-center font-black">
                    4
                  </span>
                  <span>Deploy as Web App</span>
                </div>
                <p className="text-stone-600 text-[11px] leading-relaxed">
                  Click <strong>Deploy</strong> (top right) → <strong>New deployment</strong>.
                </p>
                <ul className="text-[10px] text-stone-500 space-y-0.5 list-disc pl-3">
                  <li>Click gear icon ⚙️ → select <strong>Web app</strong></li>
                  <li>Execute as: <strong>Me</strong></li>
                  <li>Who has access: <strong>Anyone</strong> (crucial)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Authorization Notice */}
          <div className="p-3.5 rounded-xl bg-[#FEFCE8] border border-[#F5D949] text-[#1C1E22] text-xs flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#7A6600] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Google Authorization Prompt:</span>
              <p className="text-[11px] text-stone-700 mt-0.5 leading-relaxed">
                When you click Deploy, Google will ask for permission to access your spreadsheet. Click <strong>Authorize access</strong> → select your Google account → click <strong>Advanced</strong> (small text at bottom) → click <strong>"Go to Royal Cleaning Sync (unsafe)"</strong> → click <strong>Allow</strong>. This grants permission only to update your own spreadsheet.
              </p>
            </div>
          </div>

          {/* Step 5: Connect Webhook URL */}
          <div className="p-4 rounded-xl bg-[#FEFCE8] border border-[#F5D949] space-y-3">
            <div className="flex items-center gap-2 font-bold text-[#1C1E22] text-sm">
              <span className="w-6 h-6 rounded-full bg-[#1C1E22] text-[#FFD500] text-xs font-bold flex items-center justify-center">
                5
              </span>
              <span>Paste Your Web App URL & Verify Connection</span>
            </div>

            <p className="text-xs text-stone-600">
              Copy the <strong>Web app URL</strong> provided by Google (it begins with <code className="text-[#7A6600] bg-white px-1 rounded border border-[#E5E2D8]">https://script.google.com/macros/s/.../exec</code>) and paste it below:
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => handleSaveUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 bg-white focus:outline-none focus:border-[#F2C900] font-mono"
                />
              </div>

              <button
                id="btn-test-sync-webhook"
                onClick={handleTestAndSync}
                disabled={testing || !webhookUrl.trim()}
                className="px-5 py-2 rounded-xl bg-[#1C1E22] hover:bg-[#111215] disabled:bg-stone-300 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#FFD500] ${testing ? 'animate-spin' : ''}`} />
                <span>{testing ? 'Testing & Syncing...' : 'Test Connection & Sync'}</span>
              </button>
            </div>

            {/* Test Result Message */}
            {testResult && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  testResult.success
                    ? 'bg-[#1C1E22] border-[#2A2D33] text-white'
                    : 'bg-white border-[#F2C900] text-[#1C1E22]'
                }`}
              >
                {testResult.success ? (
                  <Check className="w-4 h-4 text-[#FFD500] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#7A6600] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {testResult.success ? 'Successfully Connected!' : 'Connection Check Failed'}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${testResult.success ? 'text-stone-300' : 'text-stone-600'}`}>{testResult.message}</div>
                  {testResult.syncedAt && (
                    <div className="text-[10px] text-[#FFD500] mt-1">
                      Last synchronized at {testResult.syncedAt}. Check your Google Sheet to see the 5 updated tabs!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#FAF9F5] border-t border-[#E5E2D8] px-6 py-4 flex items-center justify-between">
          <span className="text-xs text-stone-500">
            Current records: {requests.length} requests • {services.length} services • {payments.length} payments
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-[#1C1E22] font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
