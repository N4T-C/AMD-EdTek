'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Plus, ArrowUp, Paperclip, SlidersHorizontal, FileText, BookOpen, X, Mic } from 'lucide-react';

interface PromptBarProps {
  onSend: (message: string, file?: File) => void;
  disabled?: boolean;
  placeholder?: string;
  onGenerateQuestionPaper?: (content: string) => void;
  onGenerateCheatsheet?: (content: string) => void;
  generatingTool?: 'qp' | 'cheatsheet' | null;
  pdfContent?: string | null;
}

export default function PromptBar({
  onSend,
  disabled,
  placeholder,
  onGenerateQuestionPaper,
  onGenerateCheatsheet,
  generatingTool,
  pdfContent,
}: PromptBarProps) {
  const [message, setMessage] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<'qp' | 'cheatsheet' | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 200) + 'px';
    }
  }, [message]);

  // Close tools dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    if (toolsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [toolsOpen]);

  const handleSubmit = () => {
    if (disabled) return;

    // If a tool is selected, trigger tool generation
    if (selectedTool) {
      const content = getToolContent();
      if (!content) return;
      if (selectedTool === 'qp') {
        onGenerateQuestionPaper?.(content);
      } else {
        onGenerateCheatsheet?.(content);
      }
      setSelectedTool(null);
      setMessage('');
      return;
    }

    // Normal chat send
    if (!message.trim() && !attachedFile) return;
    onSend(message.trim(), attachedFile || undefined);
    setMessage('');
    setAttachedFile(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
    // Reset input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePlusClick = () => {
    fileInputRef.current?.click();
  };

  const getToolContent = (): string => {
    // Priority: PDF content > typed message > empty
    if (pdfContent) return pdfContent;
    if (message.trim()) return message.trim();
    return '';
  };

  const handleToolClick = (tool: 'qp' | 'cheatsheet') => {
    setToolsOpen(false);
    setSelectedTool((prev) => (prev === tool ? null : tool));
  };

  const hasContent = !!(pdfContent || message.trim());

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {/* Attached file chip */}
      {attachedFile && (
        <div className="mb-2 flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2 w-fit animate-fade-in">
          <Paperclip size={14} className="text-violet-400" />
          <span className="text-sm text-violet-300 max-w-[200px] truncate">{attachedFile.name}</span>
          <button
            onClick={() => setAttachedFile(null)}
            className="text-slate-500 hover:text-red-400 ml-1 transition"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Selected tool chip */}
      {selectedTool && !generatingTool && (
        <div className={`mb-2 flex items-center gap-2 rounded-xl px-3 py-2 w-fit animate-fade-in ${
          selectedTool === 'qp'
            ? 'bg-violet-500/10 border border-violet-500/20'
            : 'bg-cyan-500/10 border border-cyan-500/20'
        }`}>
          {selectedTool === 'qp' ? (
            <FileText size={14} className="text-violet-400" />
          ) : (
            <BookOpen size={14} className="text-cyan-400" />
          )}
          <span className={`text-sm ${selectedTool === 'qp' ? 'text-violet-300' : 'text-cyan-300'}`}>
            {selectedTool === 'qp' ? 'Question Paper' : 'Cheatsheet'} mode — press Enter to generate
          </span>
          <button
            onClick={() => setSelectedTool(null)}
            className="text-slate-500 hover:text-red-400 ml-1 transition"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Generating tool indicator */}
      {generatingTool && (
        <div className="mb-2 flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-xl px-4 py-2.5 w-fit animate-fade-in">
          <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
          <span className="text-sm text-violet-300">
            {generatingTool === 'qp' ? 'Generating question paper...' : 'Generating cheatsheet...'}
          </span>
        </div>
      )}

      {/* Main prompt bar container — Gemini-inspired */}
      <div className="relative rounded-2xl bg-[#1e1e2e] border border-white/[0.08] shadow-xl shadow-black/20 focus-within:border-violet-500/25 transition-all">
        {/* Textarea area */}
        <div className="flex items-end px-4 pt-3 pb-1">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
            multiple
          />

          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedTool === 'qp'
                ? 'Enter a topic for your question paper, then press Enter...'
                : selectedTool === 'cheatsheet'
                ? 'Enter a topic for your cheatsheet, then press Enter...'
                : placeholder || 'Ask ED-TEK'
            }
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 py-1 resize-none outline-none text-[15px] max-h-[200px] leading-relaxed disabled:opacity-50"
          />
        </div>

        {/* Bottom toolbar row */}
        <div className="flex items-center justify-between px-3 py-2">
          {/* Left side: attach + tools */}
          <div className="flex items-center gap-1">
            {/* Attach button */}
            <button
              onClick={handlePlusClick}
              className="p-2 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-white/5 transition-all"
              title="Attach file"
            >
              <Plus size={18} />
            </button>

            {/* Tools dropdown */}
            <div ref={toolsRef} className="relative">
              <button
                onClick={() => setToolsOpen(!toolsOpen)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-all ${
                  toolsOpen
                    ? 'bg-violet-500/15 text-violet-300'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
                title="Tools"
              >
                <SlidersHorizontal size={16} />
                <span className="text-xs font-medium">Tools</span>
                {(hasContent || selectedTool) && (
                  <span className={`w-1.5 h-1.5 rounded-full ml-0.5 ${
                    selectedTool ? 'bg-emerald-400' : 'bg-violet-400'
                  }`} />
                )}
              </button>

              {/* Dropdown menu */}
              {toolsOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-72 bg-[#252538] border border-white/10 rounded-xl shadow-2xl shadow-black/40 overflow-hidden animate-slide-up z-50">
                  <div className="p-1.5">
                    <button
                      onClick={() => handleToolClick('qp')}
                      disabled={!!generatingTool}
                      className={`w-full flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-all text-left group disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedTool === 'qp' ? 'bg-violet-500/10 ring-1 ring-violet-500/30' : ''
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-violet-500/25 transition">
                        <FileText size={18} className="text-violet-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200 group-hover:text-white transition">
                          Question Paper
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          Generate a 10-20 question paper PDF from your input
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleToolClick('cheatsheet')}
                      disabled={!!generatingTool}
                      className={`w-full flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-all text-left group disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedTool === 'cheatsheet' ? 'bg-cyan-500/10 ring-1 ring-cyan-500/30' : ''
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-cyan-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-cyan-500/25 transition">
                        <BookOpen size={18} className="text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200 group-hover:text-white transition">
                          Cheatsheet
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          Create a compact cheatsheet PDF with key points &amp; formulas
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="px-4 pb-3 pt-1">
                    <p className="text-xs text-slate-600 text-center">
                      Select a tool, then type a topic and press Enter
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right side: mic + send */}
          <div className="flex items-center gap-1">
            <button
              className="p-2 text-slate-600 rounded-lg cursor-default"
              title="Voice input (coming soon)"
              disabled
            >
              <Mic size={18} />
            </button>

            <button
              onClick={handleSubmit}
              disabled={(!message.trim() && !attachedFile && !selectedTool) || disabled}
              className={`p-2 text-white rounded-lg transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95 ${
                selectedTool
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/20'
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-600/20'
              }`}
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-600 mt-3 mb-2">
        ED-TEK AI can make mistakes. Verify important information.
      </p>
    </div>
  );
}
