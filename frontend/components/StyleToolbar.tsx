'use client';

import React from 'react';
import { Palette, Type, Layout, Shield, X } from 'lucide-react';
import { DocumentModel } from '../lib/types';

export type StyleSection = 'theme' | 'typography' | 'layout' | 'decor';

interface StyleToolbarProps {
  document: DocumentModel;
  onChange: (updated: DocumentModel) => void;
  activeTab: StyleSection;
  onClose: () => void;
}

const THEME_PRESETS = [
  { name: 'Corporate Navy', primary: '#0f2b48', secondary: '#2563eb', accent: '#0d9488', surface: '#f1f5f9' },
  { name: 'Emerald Finance', primary: '#047857', secondary: '#10b981', accent: '#f59e0b', surface: '#f0fdf4' },
  { name: 'Indigo Tech', primary: '#1e1e2f', secondary: '#6366f1', accent: '#4f46e5', surface: '#f8fafc' },
  { name: 'Crimson Legal', primary: '#334155', secondary: '#475569', accent: '#dc2626', surface: '#fef2f2' },
  { name: 'Minimal Charcoal', primary: '#18181b', secondary: '#52525b', accent: '#71717a', surface: '#fafafa' },
  { name: 'Warm Terracotta', primary: '#7c2d12', secondary: '#ea580c', accent: '#d97706', surface: '#fff7ed' },
];

export default function StyleToolbar({
  document,
  onChange,
  activeTab,
  onClose
}: StyleToolbarProps) {
  const updatePage = (updates: Partial<typeof document.page>) => {
    onChange({ ...document, page: { ...document.page, ...updates } });
  };

  const updateTheme = (updates: Partial<typeof document.theme>) => {
    onChange({ ...document, theme: { ...document.theme, ...updates } });
  };

  const updateTypography = (updates: Partial<typeof document.typography>) => {
    onChange({ ...document, typography: { ...document.typography, ...updates } });
  };

  const updateDecor = (updates: Partial<typeof document.decor>) => {
    onChange({ ...document, decor: { ...document.decor, ...updates } });
  };

  const updateHeaderFooter = (updates: Partial<typeof document.header_footer>) => {
    onChange({ ...document, header_footer: { ...document.header_footer, ...updates } });
  };

  const sectionMeta: Record<StyleSection, { label: string; icon: React.ReactNode }> = {
    theme: { label: 'Colors & Themes', icon: <Palette className="w-4 h-4 text-[#4F46E5]" /> },
    typography: { label: 'Typography', icon: <Type className="w-4 h-4 text-[#4F46E5]" /> },
    layout: { label: 'Page Layout & Margins', icon: <Layout className="w-4 h-4 text-[#4F46E5]" /> },
    decor: { label: 'Headers, Footers & Borders', icon: <Shield className="w-4 h-4 text-[#4F46E5]" /> },
  };

  return (
    <div className="w-full bg-[#FFFFFF] border-b border-[#E2E8F0] px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
      {/* Left Label */}
      <div className="flex items-center gap-2 font-semibold text-[#1E293B]">
        <div className="p-1.5 rounded-lg bg-[#EEF2FF]">
          {sectionMeta[activeTab].icon}
        </div>
        <span>{sectionMeta[activeTab].label}</span>
      </div>

      {/* Controls */}
      <div className="flex-1 flex items-center justify-end gap-3 flex-wrap">
        {activeTab === 'theme' && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[#64748B] font-medium">Palettes:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {THEME_PRESETS.map((preset) => {
                const isSelected = document.theme.primary_color.toLowerCase() === preset.primary.toLowerCase();
                return (
                  <button
                    key={preset.name}
                    onClick={() => updateTheme({
                      primary_color: preset.primary,
                      secondary_color: preset.secondary,
                      accent_color: preset.accent,
                      surface_color: preset.surface
                    })}
                    title={preset.name}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border text-xs transition ${
                      isSelected
                        ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5] font-semibold'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span>{preset.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px bg-[#E2E8F0] mx-1" />

            <label className="flex items-center gap-1.5 text-[#64748B] font-medium">
              <span>Primary:</span>
              <input
                type="color"
                value={document.theme.primary_color}
                onChange={(e) => updateTheme({ primary_color: e.target.value })}
                className="w-7 h-7 rounded-lg cursor-pointer border border-[#E2E8F0] bg-[#FFFFFF] p-0.5"
              />
            </label>
          </div>
        )}

        {activeTab === 'typography' && (
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-medium">Font:</span>
              <select
                value={document.typography.font_family}
                onChange={(e) => {
                  const font = e.target.value as 'Helvetica' | 'Times-Roman' | 'Courier';
                  const boldFont = font === 'Times-Roman' ? 'Times-Bold' : font === 'Courier' ? 'Courier-Bold' : 'Helvetica-Bold';
                  updateTypography({ font_family: font, heading_font: boldFont });
                }}
                className="bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] rounded-[10px] px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="Helvetica">Helvetica (Clean & Modern)</option>
                <option value="Times-Roman">Times New Roman (Formal / Serif)</option>
                <option value="Courier">Courier (Monospace / Tech)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-medium">Base Size:</span>
              <input
                type="range"
                min="8.5"
                max="13"
                step="0.5"
                value={document.typography.base_font_size}
                onChange={(e) => updateTypography({ base_font_size: parseFloat(e.target.value) })}
                className="w-24 accent-[#4F46E5]"
              />
              <span className="text-[#4F46E5] font-mono font-semibold">{document.typography.base_font_size}pt</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-medium">Line Height:</span>
              <input
                type="range"
                min="1.2"
                max="1.8"
                step="0.05"
                value={document.typography.line_height}
                onChange={(e) => updateTypography({ line_height: parseFloat(e.target.value) })}
                className="w-24 accent-[#4F46E5]"
              />
              <span className="text-[#4F46E5] font-mono font-semibold">{document.typography.line_height}x</span>
            </div>
          </div>
        )}

        {activeTab === 'layout' && (
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-medium">Size:</span>
              <select
                value={document.page.size}
                onChange={(e) => updatePage({ size: e.target.value as any })}
                className="bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] rounded-[10px] px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#4F46E5]"
              >
                <option value="A4">A4 (Standard)</option>
                <option value="LETTER">US Letter</option>
                <option value="LEGAL">Legal</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-medium">Orientation:</span>
              <button
                onClick={() => updatePage({ orientation: document.page.orientation === 'portrait' ? 'landscape' : 'portrait' })}
                className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-xs capitalize text-[#1E293B] hover:border-[#4F46E5] font-medium"
              >
                {document.page.orientation}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[#64748B] font-medium">Margins:</span>
              {[
                { label: 'Compact (24pt)', val: 24 },
                { label: 'Balanced (38pt)', val: 38 },
                { label: 'Generous (52pt)', val: 52 },
              ].map((m) => (
                <button
                  key={m.val}
                  onClick={() => updatePage({ margin_left: m.val, margin_right: m.val, margin_top: m.val, margin_bottom: m.val })}
                  className={`px-2.5 py-1.5 rounded-[10px] border text-xs transition ${
                    document.page.margin_left === m.val
                      ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5] font-semibold'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'decor' && (
          <div className="flex items-center gap-4 flex-wrap text-[#1E293B]">
            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={document.decor.has_top_accent_bar}
                onChange={(e) => updateDecor({ has_top_accent_bar: e.target.checked })}
                className="rounded accent-[#4F46E5]"
              />
              <span>Top Accent Bar</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={document.decor.has_page_border}
                onChange={(e) => updateDecor({ has_page_border: e.target.checked })}
                className="rounded accent-[#4F46E5]"
              />
              <span>Page Border</span>
            </label>

            <div className="h-4 w-px bg-[#E2E8F0]" />

            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={document.header_footer.show_header}
                onChange={(e) => updateHeaderFooter({ show_header: e.target.checked })}
                className="rounded accent-[#4F46E5]"
              />
              <span>Show Header</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={document.header_footer.show_footer}
                onChange={(e) => updateHeaderFooter({ show_footer: e.target.checked })}
                className="rounded accent-[#4F46E5]"
              />
              <span>Footer (Page X of Y)</span>
            </label>
          </div>
        )}

        <button
          onClick={onClose}
          className="p-1.5 text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-lg transition ml-2"
          title="Close styling bar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
