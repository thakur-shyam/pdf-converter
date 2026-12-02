'use client';

import React from 'react';
import { X, FileText, Sparkles, Briefcase, Receipt, ShieldCheck } from 'lucide-react';

interface TemplateSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: string) => void;
}

const TEMPLATES = [
  {
    id: 'executive_report',
    title: 'Executive Strategy Report',
    category: 'Corporate & Board',
    description: 'Quarterly review with financial stat cards, segment breakdowns, recommendation callouts, and executive sign-off.',
    icon: FileText,
    accent: '#4F46E5',
    tag: 'Popular'
  },
  {
    id: 'resume',
    title: 'Staff Systems Architect Resume',
    category: 'Career & Tech',
    description: 'High-impact technical resume with key-value contact grid, proficiency bullet lists, and employment history.',
    icon: Briefcase,
    accent: '#6366F1',
    tag: 'High Impact'
  },
  {
    id: 'invoice',
    title: 'Commercial Services Invoice',
    category: 'Finance & Billing',
    description: 'Complete billing breakdown with itemized services, sales tax calculations, payment terms, and wire instructions.',
    icon: Receipt,
    accent: '#16A34A',
    tag: 'Finance'
  },
  {
    id: 'nda',
    title: 'Mutual Non-Disclosure Agreement',
    category: 'Legal & Compliance',
    description: 'Formal contract format with numbered legal obligations, confidentiality clauses, and dual authorized signatories.',
    icon: ShieldCheck,
    accent: '#1E293B',
    tag: 'Formal'
  }
];

export default function TemplateSelector({
  isOpen,
  onClose,
  onSelectTemplate
}: TemplateSelectorProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/40 backdrop-blur-sm p-4">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] w-full max-w-3xl rounded-[14px] p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#1E293B]">Choose a Document Template</h3>
              <p className="text-xs text-[#64748B]">Pre-engineered for balanced typography, margins, and visual hierarchy</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <button
                key={tpl.id}
                onClick={() => {
                  onSelectTemplate(tpl.id);
                  onClose();
                }}
                className="group p-4 bg-[#F8FAFC] hover:bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#4F46E5] hover:shadow-md rounded-[12px] text-left transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      style={{ backgroundColor: `${tpl.accent}15`, color: tpl.accent }}
                      className="p-2 rounded-[10px]"
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
                      {tpl.tag}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-[#1E293B] group-hover:text-[#4F46E5] transition">
                    {tpl.title}
                  </h4>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>{tpl.category}</span>
                  <span className="text-[#4F46E5] group-hover:translate-x-1 transition font-semibold">
                    Load Template &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
