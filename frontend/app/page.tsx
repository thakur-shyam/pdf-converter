'use client';

import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles, Download, Eye, Settings, LayoutTemplate,
  Check, RefreshCw, Undo, Redo, FileEdit, Palette,
  Type, Layout, Shield
} from 'lucide-react';
import { DocumentModel } from '../lib/types';
import { INITIAL_EXECUTIVE_DOCUMENT } from '../lib/defaultDocs';
import { downloadPdf, getPdfPreviewBlob, fetchTemplate } from '../lib/api';
import ChatSidebar from '../components/ChatSidebar';
import ContentEditor from '../components/ContentEditor';
import StyleToolbar, { StyleSection } from '../components/StyleToolbar';
import DocumentCanvas from '../components/DocumentCanvas';
import PdfPreviewModal from '../components/PdfPreviewModal';
import TemplateSelector from '../components/TemplateSelector';
import SettingsModal from '../components/SettingsModal';

export default function Home() {
  const [document, setDocument] = useState<DocumentModel>(INITIAL_EXECUTIVE_DOCUMENT);
  const [history, setHistory] = useState<DocumentModel[]>([INITIAL_EXECUTIVE_DOCUMENT]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const [activeWorkspace, setActiveWorkspace] = useState<'assistant' | 'editor'>('assistant');
  const [activeStyleSection, setActiveStyleSection] = useState<StyleSection | null>(null);

  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

  // Modals state
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateDocument = useCallback((newDoc: DocumentModel, changes?: string[]) => {
    setDocument(newDoc);
    setHistory(prev => [...prev.slice(0, historyIndex + 1), newDoc]);
    setHistoryIndex(prev => prev + 1);

    if (changes && changes.length > 0) {
      showToast(`Applied: ${changes[0]}`);
    }
  }, [historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDocument(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDocument(history[historyIndex + 1]);
    }
  };

  const handleDownloadPdf = async () => {
    setIsCompiling(true);
    try {
      const blob = await downloadPdf(document);
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `${(document.title || 'document').toLowerCase().replace(/\s+/g, '_')}.pdf`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      confetti({
        particleCount: 70,
        spread: 55,
        origin: { y: 0.7 }
      });
      showToast('PDF compiled & downloaded successfully!');
    } catch {
      showToast('Compilation error: check backend on port 8000');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleOpenPdfModal = async () => {
    setIsCompiling(true);
    setIsPdfModalOpen(true);
    try {
      const blob = await getPdfPreviewBlob(document);
      if (pdfPreviewUrl) {
        window.URL.revokeObjectURL(pdfPreviewUrl);
      }
      const url = window.URL.createObjectURL(blob);
      setPdfPreviewUrl(url);
    } catch {
      showToast('Failed to compile preview');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleSelectTemplate = async (templateId: string) => {
    try {
      const tpl = await fetchTemplate(templateId);
      handleUpdateDocument(tpl, [`Loaded template: ${tpl.title}`]);
    } catch {
      showToast('Failed to load template');
    }
  };

  const toggleStyleSection = (section: StyleSection) => {
    setActiveStyleSection((prev) => (prev === section ? null : section));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleOpenPdfModal();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleDownloadPdf();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [document, historyIndex]);

  return (
    <div className="flex flex-col min-h-screen lg:h-screen w-full bg-[#F4F6FA] text-[#1E293B] font-sans lg:overflow-hidden">
      {/* 1. MAIN HEADER */}
      <header className="h-14 bg-[#FFFFFF] border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between z-30 flex-shrink-0">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-[#4F46E5] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-[#1E293B]">
              Docu<span className="text-[#4F46E5]">Craft</span> AI
            </span>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
              Document Automation
            </span>
          </div>
        </div>

        {/* Header Actions: Undo, Redo, Preview PDF, Export PDF */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-0.5">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-1.5 text-[#64748B] hover:text-[#1E293B] disabled:opacity-35 rounded-lg transition"
              title="Undo (Ctrl+Z)"
            >
              <Undo className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 text-[#64748B] hover:text-[#1E293B] disabled:opacity-35 rounded-lg transition"
              title="Redo (Ctrl+Y)"
            >
              <Redo className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleOpenPdfModal}
            disabled={isCompiling}
            className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#1E293B] text-xs font-medium border border-[#E2E8F0] transition"
          >
            <Eye className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span className="hidden sm:inline">Preview PDF</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={isCompiling}
            className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-sm transition disabled:opacity-50"
          >
            {isCompiling ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Export PDF</span>
          </button>
        </div>
      </header>

      {/* 2. HORIZONTAL TOP NAVIGATION BAR */}
      <nav className="bg-[#FFFFFF] border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-shrink-0 z-20">
        <button
          onClick={() => setActiveWorkspace('assistant')}
          className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeWorkspace === 'assistant'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Assistant</span>
        </button>

        <button
          onClick={() => setActiveWorkspace('editor')}
          className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeWorkspace === 'editor'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <FileEdit className="w-3.5 h-3.5" />
          <span>Content Editor</span>
        </button>

        <div className="h-4 w-px bg-[#E2E8F0] mx-1 flex-shrink-0" />

        <button
          onClick={() => setIsTemplateModalOpen(true)}
          className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] transition"
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span>Templates</span>
        </button>

        <button
          onClick={() => toggleStyleSection('theme')}
          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeStyleSection === 'theme'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Colors &amp; Themes</span>
        </button>

        <button
          onClick={() => toggleStyleSection('typography')}
          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeStyleSection === 'typography'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Type className="w-3.5 h-3.5" />
          <span>Typography</span>
        </button>

        <button
          onClick={() => toggleStyleSection('layout')}
          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeStyleSection === 'layout'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Layout className="w-3.5 h-3.5" />
          <span>Page Layout</span>
        </button>

        <button
          onClick={() => toggleStyleSection('decor')}
          className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition ${
            activeStyleSection === 'decor'
              ? 'border-[#4F46E5] text-[#4F46E5] bg-[#EEF2FF]/50'
              : 'border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Headers &amp; Footers</span>
        </button>

        <button
          onClick={() => setIsSettingsModalOpen(true)}
          className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 border-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] transition ml-auto"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Settings</span>
        </button>
      </nav>

      {/* Contextual Style Controls Bar */}
      {activeStyleSection && (
        <StyleToolbar
          document={document}
          onChange={(updated) => handleUpdateDocument(updated, ['Updated document styling'])}
          activeTab={activeStyleSection}
          onClose={() => setActiveStyleSection(null)}
        />
      )}

      {/* 3. BALANCED TWO-COLUMN MAIN WORKSPACE */}
      <main className="flex-1 p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:overflow-hidden">
        {/* Left Column: AI Assistant OR Content Editor */}
        <section className="lg:col-span-5 xl:col-span-4 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[14px] shadow-sm overflow-hidden flex flex-col min-h-[540px] lg:min-h-0">
          {activeWorkspace === 'assistant' ? (
            <ChatSidebar
              document={document}
              onUpdateDocument={handleUpdateDocument}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
            />
          ) : (
            <ContentEditor
              document={document}
              onChange={(updated) => handleUpdateDocument(updated)}
            />
          )}
        </section>

        {/* Right Column: Live PDF Preview / Document Canvas */}
        <section className="lg:col-span-7 xl:col-span-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[14px] shadow-sm overflow-hidden flex flex-col min-h-[600px] lg:min-h-0">
          <DocumentCanvas
            document={document}
            onChange={(updated) => handleUpdateDocument(updated)}
            onDownloadPdf={handleDownloadPdf}
            onOpenPdfModal={handleOpenPdfModal}
            isCompiling={isCompiling}
          />
        </section>
      </main>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#FFFFFF] border border-[#E2E8F0] text-[#1E293B] px-4 py-2.5 rounded-[12px] shadow-lg text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[#16A34A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <PdfPreviewModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        pdfUrl={pdfPreviewUrl}
        documentTitle={document.title}
        onDownload={handleDownloadPdf}
      />

      <TemplateSelector
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
}
