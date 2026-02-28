'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Sparkles } from 'lucide-react';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  isLoading?: boolean;
  pdfName?: string;
}

export default function ChatMessage({ role, content, isLoading, pdfName }: ChatMessageProps) {
  if (role === 'user') {
    return (
      <div className="flex justify-end mb-6 animate-slide-up">
        <div className="max-w-[70%]">
          {pdfName && (
            <div className="flex items-center gap-2 mb-2 justify-end">
              <div className="flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2 text-sm text-violet-300">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                {pdfName}
              </div>
            </div>
          )}
          <div className="bg-gradient-to-br from-violet-600/90 to-indigo-600/90 text-white rounded-2xl rounded-br-md px-5 py-3 text-[15px] leading-relaxed shadow-lg shadow-violet-600/15">
            {content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-6 animate-slide-up">
      <div className="flex gap-3.5 max-w-[80%]">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center flex-shrink-0 mt-1 shadow-lg shadow-cyan-500/20">
          <Sparkles size={14} className="text-white" />
        </div>
        <div className="text-slate-200 text-[15px] leading-relaxed">
          {isLoading ? (
            <div className="flex items-center gap-1.5 py-3 px-1">
              <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <div className="prose prose-sm prose-invert max-w-none
              prose-headings:text-white prose-headings:font-semibold prose-headings:mt-4 prose-headings:mb-2
              prose-p:text-slate-300 prose-p:my-2
              prose-li:text-slate-300 prose-li:my-0.5
              prose-code:text-cyan-300 prose-code:bg-cyan-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm prose-code:border prose-code:border-cyan-500/20
              prose-pre:bg-[#0d0d24] prose-pre:rounded-xl prose-pre:border prose-pre:border-white/10 prose-pre:shadow-lg
              prose-strong:text-white
              prose-a:text-violet-400 prose-a:no-underline hover:prose-a:text-violet-300
            ">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
