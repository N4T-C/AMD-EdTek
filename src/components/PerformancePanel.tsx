'use client';

import React from 'react';
import { X, TrendingUp, TrendingDown, Minus, Target } from 'lucide-react';
import type { UserPerformance, TopicPerformance } from '@/lib/performanceTracker';

interface PerformancePanelProps {
  isOpen: boolean;
  onClose: () => void;
  performance: UserPerformance | null;
}

function MasteryBadge({ mastery }: { mastery: TopicPerformance['mastery'] }) {
  const colors = {
    beginner: 'bg-red-500/15 text-red-400 border-red-500/20',
    intermediate: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    advanced: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
    expert: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  };

  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${colors[mastery]}`}>
      {mastery}
    </span>
  );
}

function TrendIcon({ trend }: { trend: TopicPerformance['trend'] }) {
  if (trend === 'improving') return <TrendingUp size={14} className="text-emerald-400" />;
  if (trend === 'declining') return <TrendingDown size={14} className="text-red-400" />;
  return <Minus size={14} className="text-slate-500" />;
}

export default function PerformancePanel({ isOpen, onClose, performance }: PerformancePanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="w-full max-w-lg glass rounded-2xl shadow-2xl shadow-violet-900/30 max-h-[80vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Target size={16} className="text-white" />
            </div>
            <h2 className="text-white font-semibold text-lg">My Performance</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 p-1 transition">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {!performance ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-slate-300 font-medium mb-1">No data yet</h3>
              <p className="text-slate-500 text-sm">
                Take your first quiz to start tracking your performance!
              </p>
            </div>
          ) : (
            <>
              {/* Overall stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-white">{performance.totalQuizzesTaken}</p>
                  <p className="text-xs text-slate-500 mt-1">Quizzes Taken</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-violet-400">{performance.overallScore}%</p>
                  <p className="text-xs text-slate-500 mt-1">Average Score</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-white">
                    {Object.keys(performance.topicPerformance).length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Topics Studied</p>
                </div>
              </div>

              {/* Topic breakdown */}
              <h3 className="text-slate-400 font-medium text-sm mb-3 uppercase tracking-wider">Topic Performance</h3>
              <div className="space-y-3">
                {Object.values(performance.topicPerformance).map((topic) => (
                  <div key={topic.topic} className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-200 text-sm font-medium">{topic.topic}</span>
                        <TrendIcon trend={topic.trend} />
                      </div>
                      <MasteryBadge mastery={topic.mastery} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Avg: <strong className="text-white">{topic.averageScore}%</strong></span>
                      <span>Last: <strong className="text-white">{topic.lastScore}%</strong></span>
                      <span>Attempts: <strong className="text-white">{topic.totalAttempts}</strong></span>
                    </div>
                    <div className="mt-2 w-full bg-white/5 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          topic.averageScore >= 70 ? 'bg-gradient-to-r from-violet-500 to-cyan-400' :
                          topic.averageScore >= 40 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-gradient-to-r from-red-500 to-rose-400'
                        }`}
                        style={{ width: `${topic.averageScore}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent quizzes */}
              {performance.quizHistory.length > 0 && (
                <>
                  <h3 className="text-slate-400 font-medium text-sm mb-3 mt-6 uppercase tracking-wider">Recent Quizzes</h3>
                  <div className="space-y-2">
                    {performance.quizHistory.slice(-5).reverse().map((quiz, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                        <div>
                          <p className="text-slate-200 text-sm">{quiz.topic}</p>
                          <p className="text-slate-600 text-xs">{quiz.timestamp}</p>
                        </div>
                        <span className={`text-sm font-bold ${
                          quiz.percentage >= 70 ? 'text-emerald-400' :
                          quiz.percentage >= 40 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {quiz.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
