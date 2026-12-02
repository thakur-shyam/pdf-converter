'use client';

import React, { useState } from 'react';
import {
  ZoomIn, ZoomOut, RotateCcw, Plus, Trash2, ArrowUp, ArrowDown,
  Edit3, Check, Move, FileText, Table as TableIcon, List, AlertCircle,
  BarChart3, PenTool, Minus
} from 'lucide-react';
import {
  DocumentModel, DocumentBlock, HeadingBlock, ParagraphBlock,
  BulletListBlock, KeyValueGridBlock, TableBlock, CalloutBlock,
  StatCardsBlock, SignatureBlock, DividerBlock
} from '../lib/types';

interface DocumentCanvasProps {
  document: DocumentModel;
  onChange: (updated: DocumentModel) => void;
  onDownloadPdf: () => void;
  onOpenPdfModal: () => void;
  isCompiling: boolean;
}

export default function DocumentCanvas({
  document,
  onChange,
  onDownloadPdf,
  onOpenPdfModal,
  isCompiling
}: DocumentCanvasProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [hoveredBlockIndex, setHoveredBlockIndex] = useState<number | null>(null);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);

  // Quick Block Manipulators
  const updateBlock = (index: number, updated: DocumentBlock) => {
    const newBlocks = [...document.blocks];
    newBlocks[index] = updated;
    onChange({ ...document, blocks: newBlocks });
  };

  const removeBlock = (index: number) => {
    const newBlocks = document.blocks.filter((_, i) => i !== index);
    onChange({ ...document, blocks: newBlocks });
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= document.blocks.length) return;
    const newBlocks = [...document.blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;
    onChange({ ...document, blocks: newBlocks });
  };

  const addBlock = (type: DocumentBlock['type']) => {
    let newBlock: DocumentBlock;
    if (type === 'heading') {
      newBlock = { type: 'heading', text: 'New Section Title', level: 2, align: 'left' };
    } else if (type === 'paragraph') {
      newBlock = { type: 'paragraph', text: 'Enter your paragraph description here. This text will intelligently conform to your document typography and spacing.', align: 'left' };
    } else if (type === 'bullet_list') {
      newBlock = { type: 'bullet_list', items: ['High-performance execution milestone', 'Automated cloud orchestration protocol', 'Quality assurance verification metric'], style: 'check' };
    } else if (type === 'table') {
      newBlock = {
        type: 'table',
        title: 'Projected Metrics',
        headers: ['Category', 'Benchmark', 'Current Result', 'Status'],
        rows: [
          ['Architecture Optimization', '1.0s', '240ms', 'Passed'],
          ['Vector PDF Compilation', '500ms', '120ms', 'Passed'],
          ['Gemini Layout Synthesis', '3.0s', '1.2s', 'Passed'],
        ],
        alignments: ['left', 'center', 'right', 'center'],
        striped: true
      };
    } else if (type === 'callout') {
      newBlock = { type: 'callout', title: 'Key Takeaway', text: 'Always ensure layout margins provide sufficient whitespace to prevent cognitive fatigue and improve retention.', callout_type: 'tip' };
    } else if (type === 'stat_cards') {
      newBlock = {
        type: 'stat_cards',
        cards: [
          { label: 'Uptime SLA', value: '99.99%', subtext: 'Trailing 12mo', color: '#0d9488' },
          { label: 'Throughput', value: '4.8M', subtext: 'Documents/mo', color: '#2563eb' },
          { label: 'Efficiency', value: '+42%', subtext: 'Cost reduction', color: '#059669' },
        ]
      };
    } else if (type === 'signature_block') {
      newBlock = { type: 'signature_block', signer_name: 'Authorized Signatory', signer_title: 'Executive Director', organization: 'Enterprise Group LLC', date: new Date().toLocaleDateString() };
    } else {
      newBlock = { type: 'divider', style: 'accent', thickness: 1.5 };
    }

    onChange({ ...document, blocks: [...document.blocks, newBlock] });
    setShowAddMenu(false);
  };

  // Font family mapping for CSS
  const fontClass =
    document.typography.font_family === 'Times-Roman'
      ? 'font-serif'
      : document.typography.font_family === 'Courier'
      ? 'font-mono'
      : 'font-sans';

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FFFFFF] overflow-hidden relative">
      {/* Top Control Bar */}
      <div className="h-12 bg-[#FFFFFF] border-b border-[#E2E8F0] px-4 flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#1E293B] font-semibold">Live Document Preview</span>
          <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] font-mono text-[11px]">
            {document.page.size} • {document.page.orientation}
          </span>
          <span className="text-[#CBD5E1] hidden sm:inline">|</span>
          <span className="text-[#64748B] text-[11px] hidden sm:inline">
            Click any text to edit inline
          </span>
        </div>

        {/* Zoom & Action Buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#F8FAFC] rounded-[10px] p-0.5 border border-[#E2E8F0]">
            <button
              onClick={() => setZoom(Math.max(50, zoom - 10))}
              className="p-1.5 hover:text-[#1E293B] text-[#64748B] rounded-lg transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono font-medium text-[#1E293B] min-w-[42px] text-center">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(Math.min(150, zoom + 10))}
              className="p-1.5 hover:text-[#1E293B] text-[#64748B] rounded-lg transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(100)}
              className="p-1.5 hover:text-[#1E293B] text-[#64748B] rounded-lg transition ml-0.5 border-l border-[#E2E8F0]"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onOpenPdfModal}
            disabled={isCompiling}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#FFFFFF] hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] text-xs font-medium transition"
          >
            <FileText className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>PDF Preview</span>
          </button>

          <button
            onClick={onDownloadPdf}
            disabled={isCompiling}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition shadow-sm disabled:opacity-50"
          >
            {isCompiling ? (
              <span>Compiling...</span>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Canvas Scroll Viewport */}
      <div className="flex-1 overflow-auto p-6 md:p-8 bg-[#F4F6FA] flex justify-center items-start">
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease-out',
            width: document.page.orientation === 'landscape' ? '1080px' : '794px',
            minHeight: document.page.orientation === 'landscape' ? '794px' : '1123px',
            backgroundColor: document.theme.background_color,
            color: document.theme.text_color,
            paddingTop: `${document.page.margin_top}pt`,
            paddingBottom: `${document.page.margin_bottom}pt`,
            paddingLeft: `${document.page.margin_left}pt`,
            paddingRight: `${document.page.margin_right}pt`,
            fontSize: `${document.typography.base_font_size}pt`,
            lineHeight: document.typography.line_height,
          }}
          className={`shadow-[0_12px_36px_-10px_rgba(15,23,42,0.12)] rounded-sm relative selection:bg-[#4F46E5]/20 ${fontClass} transition-colors border border-[#E2E8F0]`}
        >
          {/* Top Decorative Accent Bar */}
          {document.decor.has_top_accent_bar && (
            <div
              style={{
                height: `${document.decor.top_bar_height}px`,
                backgroundColor: document.decor.top_bar_color || document.theme.primary_color,
              }}
              className="absolute top-0 left-0 right-0"
            />
          )}

          {/* Page Border */}
          {document.decor.has_page_border && (
            <div
              style={{
                borderWidth: `${document.decor.page_border_width}px`,
                borderColor: document.decor.page_border_color || document.theme.border_color,
              }}
              className="absolute inset-4 pointer-events-none border"
            />
          )}

          {/* Running Header */}
          {document.header_footer.show_header && (
            <div
              style={{
                color: '#64748b',
                borderColor: document.theme.border_color,
                marginBottom: '18px',
                paddingBottom: '6px',
              }}
              className={`flex items-center justify-between text-[11px] uppercase tracking-wider ${
                document.header_footer.header_rule ? 'border-b' : ''
              }`}
            >
              <input
                type="text"
                value={document.header_footer.header_left || ''}
                onChange={(e) =>
                  onChange({
                    ...document,
                    header_footer: { ...document.header_footer, header_left: e.target.value },
                  })
                }
                placeholder="Header Left"
                className="bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none text-left flex-1"
              />
              <input
                type="text"
                value={document.header_footer.header_right || ''}
                onChange={(e) =>
                  onChange({
                    ...document,
                    header_footer: { ...document.header_footer, header_right: e.target.value },
                  })
                }
                placeholder="Header Right"
                className="bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none text-right flex-1"
              />
            </div>
          )}

          {/* Document Title Header Strip */}
          <div className="mb-6 group relative">
            <input
              type="text"
              value={document.title}
              onChange={(e) => onChange({ ...document, title: e.target.value })}
              style={{
                color: document.theme.primary_color,
                fontSize: `${document.typography.base_font_size * 2.3}pt`,
                lineHeight: 1.15,
              }}
              className="w-full font-bold bg-transparent hover:bg-black/5 focus:bg-white/80 rounded px-1 py-0.5 outline-none transition"
              placeholder="Document Title"
            />

            {document.subtitle !== undefined && (
              <input
                type="text"
                value={document.subtitle || ''}
                onChange={(e) => onChange({ ...document, subtitle: e.target.value })}
                style={{
                  color: '#64748b',
                  fontSize: `${document.typography.base_font_size * 1.2}pt`,
                }}
                className="w-full mt-1 bg-transparent hover:bg-black/5 focus:bg-white/80 rounded px-1 py-0.5 outline-none transition"
                placeholder="Subtitle or document summary..."
              />
            )}

            {/* Meta Strip */}
            <div className="mt-3 flex items-center gap-4 text-xs text-slate-500 border-b pb-3 border-slate-200">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-slate-700">Author:</span>
                <input
                  type="text"
                  value={document.author || ''}
                  onChange={(e) => onChange({ ...document, author: e.target.value })}
                  placeholder="Author / Org"
                  className="bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none"
                />
              </div>

              <span>•</span>

              <div className="flex items-center gap-1">
                <span className="font-semibold text-slate-700">Date:</span>
                <input
                  type="text"
                  value={document.date || ''}
                  onChange={(e) => onChange({ ...document, date: e.target.value })}
                  placeholder="Date"
                  className="bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none"
                />
              </div>

              {document.version && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-slate-700">Version:</span>
                    <input
                      type="text"
                      value={document.version}
                      onChange={(e) => onChange({ ...document, version: e.target.value })}
                      className="bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none w-16"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Document Section Blocks */}
          <div className="space-y-4">
            {document.blocks.map((block, index) => (
              <div
                key={index}
                onMouseEnter={() => setHoveredBlockIndex(index)}
                onMouseLeave={() => setHoveredBlockIndex(null)}
                className="relative group rounded-md p-1 -m-1 transition hover:ring-1 hover:ring-sky-400/40"
              >
                {/* Floating Action Controls for Block */}
                {hoveredBlockIndex === index && (
                  <div className="absolute right-0 -top-4 flex items-center gap-1 bg-slate-900 text-white rounded-md shadow-lg px-2 py-0.5 text-[11px] z-20 border border-slate-700">
                    <span className="text-slate-400 font-mono capitalize mr-1">{block.type}</span>
                    <button
                      onClick={() => moveBlock(index, 'up')}
                      disabled={index === 0}
                      className="p-1 hover:text-sky-400 disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => moveBlock(index, 'down')}
                      disabled={index === document.blocks.length - 1}
                      className="p-1 hover:text-sky-400 disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeBlock(index)}
                      className="p-1 hover:text-rose-400 ml-1 border-l border-slate-700 pl-1.5"
                      title="Delete Block"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* HEADING BLOCK */}
                {block.type === 'heading' && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {block.badge && (
                        <span
                          style={{ color: document.theme.secondary_color }}
                          className="text-[10px] font-bold tracking-wider uppercase border px-1.5 py-0.5 rounded"
                        >
                          {block.badge}
                        </span>
                      )}
                      <input
                        type="text"
                        value={block.text}
                        onChange={(e) => updateBlock(index, { ...block, text: e.target.value })}
                        style={{
                          color: block.level === 1 ? document.theme.heading_color : document.theme.primary_color,
                          fontSize: `${
                            document.typography.base_font_size * (block.level === 1 ? 1.7 : block.level === 2 ? 1.35 : 1.15)
                          }pt`,
                          fontWeight: 700,
                          textAlign: block.align || 'left',
                        }}
                        className="w-full bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none"
                      />
                    </div>
                    {block.level === 1 && (
                      <div
                        style={{ backgroundColor: document.theme.secondary_color }}
                        className="h-0.5 w-full mt-1 mb-2"
                      />
                    )}
                  </div>
                )}

                {/* PARAGRAPH BLOCK */}
                {block.type === 'paragraph' && (
                  <textarea
                    value={block.text}
                    onChange={(e) => updateBlock(index, { ...block, text: e.target.value })}
                    style={{
                      fontSize: block.is_lead
                        ? `${document.typography.base_font_size * 1.15}pt`
                        : `${document.typography.base_font_size}pt`,
                      textAlign: block.align || 'left',
                    }}
                    rows={Math.max(2, Math.ceil(block.text.length / 80))}
                    className="w-full bg-transparent hover:bg-black/5 focus:bg-white rounded p-1 outline-none resize-none leading-relaxed"
                  />
                )}

                {/* STAT CARDS BLOCK */}
                {block.type === 'stat_cards' && (
                  <div
                    style={{
                      backgroundColor: document.theme.surface_color,
                      borderColor: document.theme.border_color,
                    }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3.5 rounded-lg border my-2"
                  >
                    {block.cards.map((card, cIdx) => (
                      <div key={cIdx} className="space-y-0.5">
                        <input
                          type="text"
                          value={card.label}
                          onChange={(e) => {
                            const newCards = [...block.cards];
                            newCards[cIdx].label = e.target.value;
                            updateBlock(index, { ...block, cards: newCards });
                          }}
                          className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-transparent outline-none w-full"
                        />
                        <input
                          type="text"
                          value={card.value}
                          onChange={(e) => {
                            const newCards = [...block.cards];
                            newCards[cIdx].value = e.target.value;
                            updateBlock(index, { ...block, cards: newCards });
                          }}
                          style={{ color: card.color || document.theme.primary_color }}
                          className="text-xl font-extrabold bg-transparent outline-none w-full"
                        />
                        {card.subtext && (
                          <input
                            type="text"
                            value={card.subtext}
                            onChange={(e) => {
                              const newCards = [...block.cards];
                              newCards[cIdx].subtext = e.target.value;
                              updateBlock(index, { ...block, cards: newCards });
                            }}
                            className="text-[10px] text-emerald-600 bg-transparent outline-none w-full"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* TABLE BLOCK */}
                {block.type === 'table' && (
                  <div className="my-3 space-y-1 overflow-x-auto">
                    {block.title && (
                      <h4
                        style={{ color: document.theme.heading_color }}
                        className="font-bold text-sm mb-1.5"
                      >
                        {block.title}
                      </h4>
                    )}
                    <table
                      style={{ borderColor: document.theme.border_color }}
                      className="w-full border-collapse border text-xs"
                    >
                      <thead>
                        <tr style={{ backgroundColor: document.theme.primary_color }}>
                          {block.headers.map((h, hIdx) => (
                            <th
                              key={hIdx}
                              className="text-white font-semibold p-2 border border-slate-700/30 text-left"
                            >
                              <input
                                type="text"
                                value={h}
                                onChange={(e) => {
                                  const newH = [...block.headers];
                                  newH[hIdx] = e.target.value;
                                  updateBlock(index, { ...block, headers: newH });
                                }}
                                className="bg-transparent text-white font-semibold outline-none w-full"
                              />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {block.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            style={{
                              backgroundColor:
                                block.striped && rIdx % 2 === 1
                                  ? document.theme.surface_color
                                  : 'transparent',
                            }}
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                style={{ borderColor: document.theme.border_color }}
                                className="p-2 border"
                              >
                                <input
                                  type="text"
                                  value={cell}
                                  onChange={(e) => {
                                    const newRows = [...block.rows];
                                    newRows[rIdx][cIdx] = e.target.value;
                                    updateBlock(index, { ...block, rows: newRows });
                                  }}
                                  className="bg-transparent outline-none w-full"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* CALLOUT BLOCK */}
                {block.type === 'callout' && (
                  <div
                    style={{
                      backgroundColor: document.theme.surface_color,
                      borderLeftColor:
                        block.callout_type === 'warning'
                          ? '#f59e0b'
                          : block.callout_type === 'success'
                          ? '#10b981'
                          : document.theme.primary_color,
                      borderColor: document.theme.border_color,
                    }}
                    className="p-3.5 rounded-r-lg border border-l-4 my-2 space-y-1"
                  >
                    {block.title && (
                      <input
                        type="text"
                        value={block.title}
                        onChange={(e) => updateBlock(index, { ...block, title: e.target.value })}
                        style={{ color: document.theme.heading_color }}
                        className="font-bold text-sm bg-transparent outline-none w-full"
                      />
                    )}
                    <textarea
                      value={block.text}
                      onChange={(e) => updateBlock(index, { ...block, text: e.target.value })}
                      className="w-full bg-transparent outline-none resize-none leading-relaxed text-xs"
                      rows={2}
                    />
                  </div>
                )}

                {/* BULLET LIST BLOCK */}
                {block.type === 'bullet_list' && (
                  <div className="space-y-1 my-2">
                    {block.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-start gap-2">
                        <span
                          style={{ color: document.theme.secondary_color }}
                          className="font-bold text-sm"
                        >
                          {block.style === 'check'
                            ? '✓'
                            : block.style === 'numbered'
                            ? `${itemIdx + 1}.`
                            : '•'}
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newItems = [...block.items];
                            newItems[itemIdx] = e.target.value;
                            updateBlock(index, { ...block, items: newItems });
                          }}
                          className="flex-1 bg-transparent hover:bg-black/5 focus:bg-white rounded px-1 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* KEY VALUE GRID BLOCK */}
                {block.type === 'key_value_grid' && (
                  <div className="my-2 space-y-1">
                    {block.title && (
                      <h4 className="font-bold text-sm mb-1">{block.title}</h4>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-3">
                      {block.items.map((item, iIdx) => (
                        <div key={iIdx} className="space-y-0.5">
                          <input
                            type="text"
                            value={item.key}
                            onChange={(e) => {
                              const newItems = [...block.items];
                              newItems[iIdx].key = e.target.value;
                              updateBlock(index, { ...block, items: newItems });
                            }}
                            style={{ color: document.theme.secondary_color }}
                            className="text-[11px] font-bold uppercase tracking-wider bg-transparent outline-none w-full"
                          />
                          <input
                            type="text"
                            value={item.value}
                            onChange={(e) => {
                              const newItems = [...block.items];
                              newItems[iIdx].value = e.target.value;
                              updateBlock(index, { ...block, items: newItems });
                            }}
                            className="text-xs bg-transparent outline-none w-full font-medium"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DIVIDER BLOCK */}
                {block.type === 'divider' && (
                  <hr
                    style={{
                      borderColor:
                        block.style === 'accent'
                          ? document.theme.secondary_color
                          : document.theme.border_color,
                      borderTopWidth: `${block.thickness}px`,
                    }}
                    className="my-3 border-0 border-t"
                  />
                )}

                {/* SIGNATURE BLOCK */}
                {block.type === 'signature_block' && (
                  <div className="mt-6 pt-4 max-w-xs space-y-1">
                    <div className="h-10 border-b border-slate-700/60 flex items-end pb-1 text-slate-400 italic text-xs">
                      [Digital Signature Affixed]
                    </div>
                    <input
                      type="text"
                      value={block.signer_name}
                      onChange={(e) => updateBlock(index, { ...block, signer_name: e.target.value })}
                      className="font-bold text-xs bg-transparent outline-none w-full"
                    />
                    <input
                      type="text"
                      value={block.signer_title}
                      onChange={(e) => updateBlock(index, { ...block, signer_title: e.target.value })}
                      className="text-slate-500 text-[11px] bg-transparent outline-none w-full"
                    />
                    {block.organization && (
                      <input
                        type="text"
                        value={block.organization}
                        onChange={(e) => updateBlock(index, { ...block, organization: e.target.value })}
                        className="text-slate-400 text-[10px] bg-transparent outline-none w-full"
                      />
                    )}
                    {block.date && (
                      <input
                        type="text"
                        value={block.date}
                        onChange={(e) => updateBlock(index, { ...block, date: e.target.value })}
                        className="text-slate-400 text-[10px] bg-transparent outline-none w-full"
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add Block Floating Button at the bottom */}
          <div className="mt-8 pt-4 border-t border-dashed border-[#E2E8F0] flex justify-center relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-medium hover:bg-[#4338CA] transition shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Insert Document Block</span>
            </button>

            {showAddMenu && (
              <div className="absolute bottom-11 bg-[#FFFFFF] text-[#1E293B] border border-[#E2E8F0] rounded-[12px] shadow-xl p-2 grid grid-cols-2 gap-1 w-64 z-30 text-xs">
                <button
                  onClick={() => addBlock('heading')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <FileText className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>Heading</span>
                </button>
                <button
                  onClick={() => addBlock('paragraph')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Paragraph</span>
                </button>
                <button
                  onClick={() => addBlock('stat_cards')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-[#6366F1]" />
                  <span>Stat Cards</span>
                </button>
                <button
                  onClick={() => addBlock('table')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <TableIcon className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>Table</span>
                </button>
                <button
                  onClick={() => addBlock('callout')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-[#6366F1]" />
                  <span>Callout Box</span>
                </button>
                <button
                  onClick={() => addBlock('bullet_list')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <List className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Bullet List</span>
                </button>
                <button
                  onClick={() => addBlock('signature_block')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <PenTool className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>Signature</span>
                </button>
                <button
                  onClick={() => addBlock('divider')}
                  className="flex items-center gap-2 p-2 hover:bg-[#F8FAFC] hover:text-[#4F46E5] rounded-lg text-left"
                >
                  <Minus className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Divider Line</span>
                </button>
              </div>
            )}
          </div>

          {/* Running Footer */}
          {document.header_footer.show_footer && (
            <div
              style={{
                color: '#64748b',
                borderColor: document.theme.border_color,
                marginTop: '36px',
                paddingTop: '8px',
              }}
              className={`flex items-center justify-between text-[10px] ${
                document.header_footer.footer_rule ? 'border-t' : ''
              }`}
            >
              <span>{document.header_footer.footer_left || ''}</span>
              <span>Page 1 of 1</span>
              <span>{document.header_footer.footer_right || ''}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
