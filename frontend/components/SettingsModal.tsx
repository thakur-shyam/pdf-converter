'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Cpu,
  ShieldCheck,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
}: SettingsModalProps) {
  const [isTesting, setIsTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setStatusMessage(null);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/health');

      if (!res.ok) {
        throw new Error(`Backend returned status ${res.status}`);
      }

      const data = await res.json();

      setStatusMessage({
        type: data.gemini_connected ? 'success' : 'error',
        text: data.gemini_connected
          ? 'Backend and Gemini API are configured and connected.'
          : 'Backend is running, but Gemini API key is not configured.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Unable to connect. Make sure the FastAPI backend is running on port 8000.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/40 backdrop-blur-sm p-4">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] w-full max-w-lg rounded-[14px] p-6 shadow-xl">

        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-[#1E293B]">
                Platform Settings
              </h3>
              <p className="text-xs text-[#64748B]">
                Backend AI & PDF compilation status
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs">

          <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px]">
            <div className="flex items-center gap-2 mb-1.5">
              <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
              <span className="text-sm font-semibold text-[#1E293B]">
                Secure API Configuration
              </span>
            </div>

            <p className="text-[#64748B] leading-relaxed">
              Your Gemini API key is managed exclusively on the Python FastAPI backend via environment variables. It is never stored or exposed in the browser.
            </p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[#1E293B] font-medium flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#4F46E5]" />
                Active AI Engine
              </span>

              <span className="text-[11px] text-[#16A34A] font-mono font-semibold">
                Google Gemini
              </span>
            </div>

            <div className="text-[11px] text-[#64748B]">
              Renderer: ReportLab Platypus High-Fidelity Vector Renderer
            </div>
          </div>

          {statusMessage && (
            <div
              className={`p-3 rounded-[10px] flex items-center gap-2 border ${
                statusMessage.type === 'success'
                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#16A34A]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              )}

              <span className="font-medium">{statusMessage.text}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F8FAFC] hover:bg-[#EEF2FF] border border-[#E2E8F0] hover:border-[#C7D2FE] text-[#1E293B] hover:text-[#4F46E5] rounded-[10px] font-medium transition disabled:opacity-50"
            >
              {isTesting && (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              )}
              <span>
                {isTesting ? 'Testing...' : 'Test Connection'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-[10px] transition shadow-sm"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
