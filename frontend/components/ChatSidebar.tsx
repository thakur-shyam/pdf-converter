'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Sparkles, Wand2, RefreshCw, Bot, User, CheckCircle2, AlertCircle
} from 'lucide-react';
import { ChatMessage, DocumentModel } from '../lib/types';

interface ChatSidebarProps {
  document: DocumentModel;
  onUpdateDocument: (doc: DocumentModel, changes?: string[]) => void;
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
}

const PROMPT_SUGGESTIONS = [
  "Add a 4-column financial metrics table",
  "Switch color theme to Emerald Finance and tighten margins",
  "Make it formal with Times-Roman and a page border",
  "Add an executive signature block with date",
  "Convert this into a sleek 1-page tech resume",
  "Insert a tip callout recommending cloud migration",
];

export default function ChatSidebar({
  document,
  onUpdateDocument,
  isGenerating,
  setIsGenerating
}: ChatSidebarProps) {
  const [messages, setMessages] = useState<(ChatMessage & { isError?: boolean })[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your AI Document Assistant powered by Google Gemini. Provide any raw text, describe a document, or ask me to adjust alignment, margins, colors, typography, and sections.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputValue;
    if (!textToSend.trim() || isGenerating) return;

    const userMsg = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputValue('');
    setIsGenerating(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: textToSend,
          current_document: document,
          messages: history,
        })
      });

      if (!res.ok) {
        let detail = `Failed with status ${res.status}`;
        try {
          const errData = await res.json();
          if (errData?.detail) detail = errData.detail;
        } catch {
          // ignore parse errors
        }
        throw new Error(detail);
      }

      const data = await res.json();
      onUpdateDocument(data.document, data.applied_changes);

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: data.message || "Document layout and formatting updated.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        applied_changes: data.applied_changes,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const errMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: err.message || 'Unable to reach the FastAPI backend on port 8000.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF] text-[#1E293B]">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#1E293B]">AI Document Assistant</h2>
            <p className="text-xs text-[#16A34A] flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]"></span>
              Gemini Powered
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-1.5 mb-1 text-[11px] text-[#64748B]">
              {msg.role === 'user' ? (
                <>
                  <span className="font-medium text-[#1E293B]">You</span>
                  <User className="w-3 h-3 text-[#64748B]" />
                </>
              ) : (
                <>
                  <Bot className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span className="font-medium text-[#1E293B]">Gemini Copilot</span>
                </>
              )}
              <span>• {msg.timestamp}</span>
            </div>

            <div
              className={`p-3.5 rounded-[12px] text-xs leading-relaxed max-w-[92%] ${
                msg.role === 'user'
                  ? 'bg-[#4F46E5] text-white rounded-tr-sm shadow-sm'
                  : msg.isError
                  ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] rounded-tl-sm'
                  : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] rounded-tl-sm'
              }`}
            >
              <div className="flex items-start gap-2">
                {msg.isError && <AlertCircle className="w-4 h-4 text-[#DC2626] flex-shrink-0 mt-0.5" />}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>

              {msg.applied_changes && msg.applied_changes.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] space-y-1">
                  <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider">
                    Modifications Applied
                  </span>
                  {msg.applied_changes.map((change, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#16A34A] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{change}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex items-center gap-2.5 p-3.5 bg-[#EEF2FF] border border-[#C7D2FE] rounded-[12px] text-xs text-[#4F46E5] font-medium">
            <RefreshCw className="w-4 h-4 animate-spin text-[#4F46E5]" />
            <span>Gemini AI is formatting layout and typography...</span>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Prompt Suggestions */}
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex-shrink-0">
        <p className="text-[11px] font-medium text-[#64748B] mb-2 flex items-center gap-1.5">
          <Wand2 className="w-3.5 h-3.5 text-[#4F46E5]" />
          Quick Prompt Shortcuts
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {PROMPT_SUGGESTIONS.map((suggestion, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(suggestion)}
              disabled={isGenerating}
              className="text-[11px] px-3 py-1.5 bg-[#FFFFFF] hover:bg-[#EEF2FF] text-[#1E293B] hover:text-[#4F46E5] rounded-full whitespace-nowrap border border-[#E2E8F0] hover:border-[#C7D2FE] transition font-medium"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-[#E2E8F0] bg-[#FFFFFF] flex-shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Tell AI to format, add a section, or restyle..."
            disabled={isGenerating}
            className="flex-1 px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] placeholder-[#64748B] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/10"
          />
          <button
            type="submit"
            disabled={isGenerating || !inputValue.trim()}
            className="p-2.5 rounded-[10px] bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-40 text-white font-medium transition shadow-sm"
            title="Send prompt"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
