'use client';

import React from 'react';
import { Plus, MessageSquare, LogOut, BarChart3, X, Sparkles } from 'lucide-react';

interface ChatSession {
  id: string;
  title: string;
  timestamp: string;
}

interface SidebarProps {
  chatSessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onSignOut: () => void;
  userName: string | null;
  onTogglePerformance: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({
  chatSessions,
  currentSessionId,
  onNewChat,
  onSelectSession,
  onSignOut,
  userName,
  onTogglePerformance,
  isOpen,
  onToggle,
}: SidebarProps) {
  if (!isOpen) return null;

  return (
    <div className="w-[270px] h-screen bg-[#0d0d24] flex flex-col flex-shrink-0 border-r border-white/5 relative overflow-hidden">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-violet-600/5 via-transparent to-cyan-600/5 pointer-events-none" />

      {/* Top section */}
      <div className="p-3 relative z-10">
        <div className="flex items-center justify-between mb-2 px-3 py-2">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-violet-400" />
            <span className="text-sm font-semibold text-white">ED-TEK</span>
          </div>
          <button onClick={onToggle} className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-white/5 transition lg:hidden">
            <X size={18} />
          </button>
        </div>
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-slate-300 hover:text-white rounded-xl transition-all hover:bg-white/5 border border-transparent hover:border-violet-500/20 group"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center group-hover:from-violet-500/30 group-hover:to-cyan-500/30 transition">
            <Plus size={15} className="text-violet-400" />
          </div>
          <span>New chat</span>
        </button>
      </div>

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-3 space-y-0.5 relative z-10">
        {chatSessions.length === 0 ? (
          <div className="text-center mt-12 px-4">
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-3">
              <MessageSquare size={20} className="text-slate-600" />
            </div>
            <p className="text-slate-600 text-xs">
              Start a conversation to see your history
            </p>
          </div>
        ) : (
          <>
            <p className="text-[11px] uppercase tracking-wider text-slate-600 px-3 py-2 font-semibold">Recent</p>
            {chatSessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full text-left px-3 py-2.5 text-sm rounded-xl transition-all truncate ${
                  currentSessionId === session.id
                    ? 'bg-violet-500/15 text-violet-200 border border-violet-500/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare size={14} className={`flex-shrink-0 ${currentSessionId === session.id ? 'text-violet-400' : 'opacity-40'}`} />
                  <span className="truncate">{session.title}</span>
                </div>
              </button>
            ))}
          </>
        )}
      </div>

      {/* Bottom section */}
      <div className="p-3 border-t border-white/5 space-y-1 relative z-10">
        <button
          onClick={onTogglePerformance}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 rounded-xl transition-all group"
        >
          <BarChart3 size={16} className="text-cyan-500/70 group-hover:text-cyan-400" />
          <span>My Performance</span>
        </button>

        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/20">
              <span className="text-white text-xs font-bold">
                {userName?.charAt(0)?.toUpperCase() || '?'}
              </span>
            </div>
            <span className="text-sm text-slate-300 truncate">{userName || 'User'}</span>
          </div>
          <button
            onClick={onSignOut}
            className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 transition"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
