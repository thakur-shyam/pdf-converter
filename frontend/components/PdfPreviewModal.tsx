'use client';

import React from 'react';
import { X, Download, ExternalLink, FileCheck } from 'lucide-react';

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string | null;
  documentTitle: string;
  onDownload: () => void;
}

export default function PdfPreviewModal({
  isOpen,
  onClose,
  pdfUrl,
  documentTitle,
  onDownload
}: PdfPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/45 backdrop-blur-sm p-4 md:p-6">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] w-full max-w-5xl h-[90vh] rounded-[14px] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="h-14 px-6 border-b border-[#E2E8F0] flex items-center justify-between bg-[#FFFFFF]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1E293B] truncate max-w-md">
                {documentTitle || 'Document Preview'}
              </h3>
              <p className="text-[11px] text-[#64748B]">High-Resolution Vector PDF (ReportLab Platypus Engine)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-[10px] text-xs font-semibold transition shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-lg transition"
                title="Open in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              onClick={onClose}
              className="p-2 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-lg transition"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Viewer Frame */}
        <div className="flex-1 bg-[#F4F6FA] p-3 overflow-hidden flex items-center justify-center">
          {pdfUrl ? (
            <iframe
              src={`${pdfUrl}#toolbar=1&view=FitH`}
              className="w-full h-full rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF]"
              title="PDF Preview"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-[#64748B] gap-2.5">
              <div className="w-8 h-8 border-2 border-[#4F46E5] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Compiling vector PDF...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
