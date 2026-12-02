'use client';

import React, { useState } from 'react';
import {
  FileText, Plus, Trash2, ArrowUp, ArrowDown, ChevronDown,
  ChevronRight, Type, AlignLeft, Table as TableIcon, List,
  AlertCircle, BarChart3, PenTool, Minus, Grid
} from 'lucide-react';
import { DocumentModel, DocumentBlock } from '../lib/types';

interface ContentEditorProps {
  document: DocumentModel;
  onChange: (updated: DocumentModel) => void;
}

export default function ContentEditor({ document, onChange }: ContentEditorProps) {
  const [expandedBlock, setExpandedBlock] = useState<number | null>(0);
  const [newBlockType, setNewBlockType] = useState<DocumentBlock['type']>('paragraph');

  const updateMeta = (field: keyof DocumentModel, value: string) => {
    onChange({ ...document, [field]: value });
  };

  const updateBlock = (index: number, updated: DocumentBlock) => {
    const newBlocks = [...document.blocks];
    newBlocks[index] = updated;
    onChange({ ...document, blocks: newBlocks });
  };

  const removeBlock = (index: number) => {
    const newBlocks = document.blocks.filter((_, i) => i !== index);
    onChange({ ...document, blocks: newBlocks });
    if (expandedBlock === index) setExpandedBlock(null);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= document.blocks.length) return;
    const newBlocks = [...document.blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;
    onChange({ ...document, blocks: newBlocks });
    setExpandedBlock(targetIndex);
  };

  const handleAddBlock = () => {
    let newBlock: DocumentBlock;
    if (newBlockType === 'heading') {
      newBlock = { type: 'heading', text: 'New Section Heading', level: 2, align: 'left' };
    } else if (newBlockType === 'paragraph') {
      newBlock = { type: 'paragraph', text: 'Enter your paragraph content here.', align: 'left' };
    } else if (newBlockType === 'bullet_list') {
      newBlock = { type: 'bullet_list', items: ['Key milestone 1', 'Key milestone 2'], style: 'check' };
    } else if (newBlockType === 'table') {
      newBlock = {
        type: 'table',
        title: 'Summary Table',
        headers: ['Item', 'Quantity', 'Rate', 'Total'],
        rows: [
          ['Architecture Consulting', '20 hrs', '$200', '$4,000'],
          ['PDF Pipeline Integration', '15 hrs', '$220', '$3,300'],
        ],
        alignments: ['left', 'center', 'right', 'right'],
        striped: true,
      };
    } else if (newBlockType === 'callout') {
      newBlock = {
        type: 'callout',
        title: 'Key Takeaway',
        text: 'Highlight important information or recommendations here.',
        callout_type: 'tip',
      };
    } else if (newBlockType === 'stat_cards') {
      newBlock = {
        type: 'stat_cards',
        cards: [
          { label: 'Revenue', value: '$1.8M', subtext: '+24% YoY', color: '#4F46E5' },
          { label: 'Uptime', value: '99.99%', subtext: 'SLA Target', color: '#16A34A' },
        ],
      };
    } else if (newBlockType === 'key_value_grid') {
      newBlock = {
        type: 'key_value_grid',
        title: 'Details',
        items: [
          { key: 'Client', value: 'Acme Corp' },
          { key: 'Reference', value: 'DOC-2026-01' },
        ],
        columns: 2,
      };
    } else if (newBlockType === 'signature_block') {
      newBlock = {
        type: 'signature_block',
        signer_name: 'Authorized Signatory',
        signer_title: 'Executive Director',
        organization: 'Enterprise Group',
        date: new Date().toLocaleDateString(),
      };
    } else {
      newBlock = { type: 'divider', style: 'accent', thickness: 1.5 };
    }

    const nextBlocks = [...document.blocks, newBlock];
    onChange({ ...document, blocks: nextBlocks });
    setExpandedBlock(nextBlocks.length - 1);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFFFF]">
      {/* Panel Header */}
      <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#1E293B]">Content Editor</h2>
            <p className="text-xs text-[#64748B]">Edit document metadata & structured sections</p>
          </div>
        </div>
        <span className="text-[11px] font-medium text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-full">
          {document.blocks.length} blocks
        </span>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Document Metadata Card */}
        <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Document Header & Metadata
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">Title</label>
            <input
              type="text"
              value={document.title}
              onChange={(e) => updateMeta('title', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/10"
              placeholder="Document Title"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1E293B] mb-1">Subtitle</label>
            <input
              type="text"
              value={document.subtitle || ''}
              onChange={(e) => updateMeta('subtitle', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/10"
              placeholder="Subtitle or brief summary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1">Author / Org</label>
              <input
                type="text"
                value={document.author || ''}
                onChange={(e) => updateMeta('author', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
                placeholder="Author"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E293B] mb-1">Date</label>
              <input
                type="text"
                value={document.date || ''}
                onChange={(e) => updateMeta('date', e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
                placeholder="November 2026"
              />
            </div>
          </div>
        </div>

        {/* Section Blocks */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Document Sections
          </h3>

          {document.blocks.map((block, idx) => {
            const isExpanded = expandedBlock === idx;
            const blockLabel = block.type.replace(/_/g, ' ');
            const previewText =
              'text' in block && block.text
                ? block.text.slice(0, 40)
                : 'title' in block && block.title
                ? block.title
                : 'signer_name' in block
                ? block.signer_name
                : '';

            return (
              <div
                key={idx}
                className={`rounded-[12px] border transition ${
                  isExpanded
                    ? 'border-[#4F46E5]/40 bg-[#FFFFFF] shadow-sm'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                }`}
              >
                {/* Accordion Header */}
                <div
                  onClick={() => setExpandedBlock(isExpanded ? null : idx)}
                  className="px-3.5 py-2.5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#4F46E5] flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#64748B] flex-shrink-0" />
                    )}
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded-md flex-shrink-0">
                      {blockLabel}
                    </span>
                    {previewText && (
                      <span className="text-xs text-[#64748B] truncate">
                        {previewText}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1 flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => moveBlock(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 text-[#64748B] hover:text-[#1E293B] disabled:opacity-30 rounded"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveBlock(idx, 'down')}
                      disabled={idx === document.blocks.length - 1}
                      className="p-1 text-[#64748B] hover:text-[#1E293B] disabled:opacity-30 rounded"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => removeBlock(idx)}
                      className="p-1 text-[#64748B] hover:text-[#DC2626] rounded"
                      title="Delete block"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Editor Body */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] space-y-3 text-xs">
                    {block.type === 'heading' && (
                      <>
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">Heading Text</label>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => updateBlock(idx, { ...block, text: e.target.value })}
                            className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block font-medium text-[#1E293B] mb-1">Level</label>
                            <select
                              value={block.level}
                              onChange={(e) => updateBlock(idx, { ...block, level: Number(e.target.value) })}
                              className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                            >
                              <option value={1}>H1</option>
                              <option value={2}>H2</option>
                              <option value={3}>H3</option>
                            </select>
                          </div>
                          <div>
                            <label className="block font-medium text-[#1E293B] mb-1">Align</label>
                            <select
                              value={block.align || 'left'}
                              onChange={(e) => updateBlock(idx, { ...block, align: e.target.value as any })}
                              className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </div>
                          <div>
                            <label className="block font-medium text-[#1E293B] mb-1">Badge</label>
                            <input
                              type="text"
                              value={block.badge || ''}
                              onChange={(e) => updateBlock(idx, { ...block, badge: e.target.value })}
                              placeholder="Optional"
                              className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {block.type === 'paragraph' && (
                      <>
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">Paragraph Content</label>
                          <textarea
                            rows={4}
                            value={block.text}
                            onChange={(e) => updateBlock(idx, { ...block, text: e.target.value })}
                            className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer text-[#1E293B]">
                            <input
                              type="checkbox"
                              checked={!!block.is_lead}
                              onChange={(e) => updateBlock(idx, { ...block, is_lead: e.target.checked })}
                              className="rounded accent-[#4F46E5]"
                            />
                            <span>Lead intro paragraph</span>
                          </label>
                          <select
                            value={block.align || 'left'}
                            onChange={(e) => updateBlock(idx, { ...block, align: e.target.value as any })}
                            className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                          >
                            <option value="left">Align Left</option>
                            <option value="center">Align Center</option>
                            <option value="right">Align Right</option>
                            <option value="justify">Justify</option>
                          </select>
                        </div>
                      </>
                    )}

                    {block.type === 'bullet_list' && (
                      <>
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">Items (one per line)</label>
                          <textarea
                            rows={4}
                            value={block.items.join('\n')}
                            onChange={(e) =>
                              updateBlock(idx, {
                                ...block,
                                items: e.target.value.split('\n'),
                              })
                            }
                            className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
                          />
                        </div>
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">List Style</label>
                          <select
                            value={block.style}
                            onChange={(e) => updateBlock(idx, { ...block, style: e.target.value as any })}
                            className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                          >
                            <option value="bullet">Bullet</option>
                            <option value="check">Checkmark</option>
                            <option value="numbered">Numbered</option>
                            <option value="dash">Dash</option>
                          </select>
                        </div>
                      </>
                    )}

                    {block.type === 'callout' && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-medium text-[#1E293B] mb-1">Title</label>
                            <input
                              type="text"
                              value={block.title || ''}
                              onChange={(e) => updateBlock(idx, { ...block, title: e.target.value })}
                              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                            />
                          </div>
                          <div>
                            <label className="block font-medium text-[#1E293B] mb-1">Variant</label>
                            <select
                              value={block.callout_type}
                              onChange={(e) => updateBlock(idx, { ...block, callout_type: e.target.value as any })}
                              className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                            >
                              <option value="info">Info</option>
                              <option value="tip">Tip</option>
                              <option value="success">Success</option>
                              <option value="warning">Warning</option>
                              <option value="quote">Quote</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">Message</label>
                          <textarea
                            rows={3}
                            value={block.text}
                            onChange={(e) => updateBlock(idx, { ...block, text: e.target.value })}
                            className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                          />
                        </div>
                      </>
                    )}

                    {block.type === 'stat_cards' && (
                      <div className="space-y-2">
                        {block.cards.map((card, cIdx) => (
                          <div key={cIdx} className="grid grid-cols-3 gap-2 p-2 bg-[#F8FAFC] rounded-[10px] border border-[#E2E8F0]">
                            <input
                              type="text"
                              value={card.label}
                              onChange={(e) => {
                                const cards = [...block.cards];
                                cards[cIdx] = { ...card, label: e.target.value };
                                updateBlock(idx, { ...block, cards });
                              }}
                              placeholder="Label"
                              className="px-2 py-1.5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
                            />
                            <input
                              type="text"
                              value={card.value}
                              onChange={(e) => {
                                const cards = [...block.cards];
                                cards[cIdx] = { ...card, value: e.target.value };
                                updateBlock(idx, { ...block, cards });
                              }}
                              placeholder="Value"
                              className="px-2 py-1.5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg text-[#1E293B] font-semibold"
                            />
                            <input
                              type="text"
                              value={card.subtext || ''}
                              onChange={(e) => {
                                const cards = [...block.cards];
                                cards[cIdx] = { ...card, subtext: e.target.value };
                                updateBlock(idx, { ...block, cards });
                              }}
                              placeholder="Subtext"
                              className="px-2 py-1.5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg text-[#64748B]"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {block.type === 'table' && (
                      <div className="space-y-2">
                        <div>
                          <label className="block font-medium text-[#1E293B] mb-1">Table Title</label>
                          <input
                            type="text"
                            value={block.title || ''}
                            onChange={(e) => updateBlock(idx, { ...block, title: e.target.value })}
                            className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                          />
                        </div>
                        <p className="text-[11px] text-[#64748B]">
                          Tip: Click directly on any cell in the live Document Canvas on the right to edit table headers and rows inline.
                        </p>
                      </div>
                    )}

                    {block.type === 'key_value_grid' && (
                      <div className="space-y-2">
                        {block.items.map((item, iIdx) => (
                          <div key={iIdx} className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={item.key}
                              onChange={(e) => {
                                const items = [...block.items];
                                items[iIdx] = { ...item, key: e.target.value };
                                updateBlock(idx, { ...block, items });
                              }}
                              className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
                            />
                            <input
                              type="text"
                              value={item.value}
                              onChange={(e) => {
                                const items = [...block.items];
                                items[iIdx] = { ...item, value: e.target.value };
                                updateBlock(idx, { ...block, items });
                              }}
                              className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {block.type === 'signature_block' && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={block.signer_name}
                          onChange={(e) => updateBlock(idx, { ...block, signer_name: e.target.value })}
                          placeholder="Signer Name"
                          className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                        />
                        <input
                          type="text"
                          value={block.signer_title}
                          onChange={(e) => updateBlock(idx, { ...block, signer_title: e.target.value })}
                          placeholder="Signer Title"
                          className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                        />
                        <input
                          type="text"
                          value={block.organization || ''}
                          onChange={(e) => updateBlock(idx, { ...block, organization: e.target.value })}
                          placeholder="Organization"
                          className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                        />
                        <input
                          type="text"
                          value={block.date || ''}
                          onChange={(e) => updateBlock(idx, { ...block, date: e.target.value })}
                          placeholder="Date"
                          className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                        />
                      </div>
                    )}

                    {block.type === 'divider' && (
                      <div className="flex items-center gap-3">
                        <select
                          value={block.style}
                          onChange={(e) => updateBlock(idx, { ...block, style: e.target.value as any })}
                          className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] text-[#1E293B]"
                        >
                          <option value="solid">Solid Line</option>
                          <option value="accent">Accent Line</option>
                          <option value="dashed">Dashed Line</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Add Section Bar */}
      <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-2 flex-shrink-0">
        <select
          value={newBlockType}
          onChange={(e) => setNewBlockType(e.target.value as DocumentBlock['type'])}
          className="flex-1 px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] text-[#1E293B] focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="paragraph">Paragraph</option>
          <option value="heading">Heading</option>
          <option value="stat_cards">Stat Cards</option>
          <option value="table">Table</option>
          <option value="callout">Callout Box</option>
          <option value="bullet_list">Bullet List</option>
          <option value="key_value_grid">Key-Value Grid</option>
          <option value="signature_block">Signature Block</option>
          <option value="divider">Divider Line</option>
        </select>
        <button
          onClick={handleAddBlock}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold rounded-[10px] shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Section</span>
        </button>
      </div>
    </div>
  );
}
