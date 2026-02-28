'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle, XCircle, Loader2, Sparkles, Zap } from 'lucide-react';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface Quiz {
  topic: string;
  questions: QuizQuestion[];
}

interface QuizPopupProps {
  isVisible: boolean;
  onClose: () => void;
  onQuizComplete: (result: {
    topic: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    weakAreas: string[];
    strongAreas: string[];
  }) => void;
  content: string;
  topic: string;
  performanceContext?: string;
}

export default function QuizPopup({
  isVisible,
  onClose,
  onQuizComplete,
  content,
  topic,
  performanceContext,
}: QuizPopupProps) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [hasPrompted, setHasPrompted] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (isVisible && !hasPrompted) {
      setHasPrompted(true);
      setMinimized(false);
      setAccepted(false);
      setQuiz(null);
      setCurrentQuestion(0);
      setSelectedAnswers({});
      setShowResults(false);
      setShowExplanation(false);
    }
  }, [isVisible, hasPrompted]);

  useEffect(() => {
    if (!isVisible) {
      setHasPrompted(false);
    }
  }, [isVisible]);

  const generateQuiz = async () => {
    setLoading(true);
    setAccepted(true);
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic, performanceContext }),
      });
      const data = await res.json();
      if (data.quiz) {
        setQuiz(data.quiz);
      }
    } catch (error) {
      console.error('Failed to generate quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId: number, optionIndex: number) => {
    if (selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    if (currentQuestion < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      calculateResults();
    }
  };

  const calculateResults = () => {
    if (!quiz) return;
    let score = 0;
    const weakAreas: string[] = [];
    const strongAreas: string[] = [];

    quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
        strongAreas.push(q.question.substring(0, 50));
      } else {
        weakAreas.push(q.question.substring(0, 50));
      }
    });

    const percentage = Math.round((score / quiz.questions.length) * 100);
    setShowResults(true);

    onQuizComplete({
      topic: quiz.topic,
      score,
      totalQuestions: quiz.questions.length,
      percentage,
      weakAreas,
      strongAreas,
    });
  };

  if (!isVisible) return null;

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-5 py-3 rounded-2xl shadow-lg shadow-violet-600/30 hover:shadow-violet-500/40 transition-all z-50 flex items-center gap-2 animate-pulse-glow"
      >
        <Zap size={16} />
        <span className="text-sm font-medium">Quiz Available</span>
      </button>
    );
  }

  // Initial prompt
  if (!accepted) {
    return (
      <div className="fixed bottom-6 right-6 w-[360px] glass rounded-2xl shadow-2xl shadow-violet-900/30 z-50 overflow-hidden animate-in slide-in-from-bottom-4">
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Zap size={16} className="text-white" />
              </div>
              <h3 className="text-white font-semibold text-base">Ready for a Quiz?</h3>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-300 p-1 transition">
              <X size={18} />
            </button>
          </div>
          <p className="text-slate-400 text-sm mb-4 leading-relaxed">
            Test your understanding of <strong className="text-violet-300">{topic}</strong> with a quick 5-question quiz.
          </p>
          <div className="flex gap-2">
            <button
              onClick={generateQuiz}
              className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2.5 px-4 rounded-xl text-sm font-medium hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
            >
              Take Quiz
            </button>
            <button
              onClick={() => setMinimized(true)}
              className="px-4 py-2.5 text-slate-500 hover:text-slate-300 text-sm rounded-xl hover:bg-white/5 transition"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading
  if (loading) {
    return (
      <div className="fixed bottom-6 right-6 w-[360px] glass rounded-2xl shadow-2xl shadow-violet-900/30 z-50 p-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="text-violet-400 animate-spin" />
          <p className="text-slate-400 text-sm">Generating your quiz...</p>
        </div>
      </div>
    );
  }

  // Quiz questions
  if (quiz && !showResults) {
    const q = quiz.questions[currentQuestion];
    const answered = selectedAnswers[q.id] !== undefined;
    const isCorrect = selectedAnswers[q.id] === q.correctAnswer;

    return (
      <div className="fixed bottom-6 right-6 w-[400px] max-h-[80vh] glass rounded-2xl shadow-2xl shadow-violet-900/30 z-50 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-400">
              Question {currentQuestion + 1}/{quiz.questions.length}
            </span>
            <div className="flex gap-1 ml-2">
              {quiz.questions.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === currentQuestion
                      ? 'bg-violet-400 shadow-sm shadow-violet-400/50'
                      : selectedAnswers[quiz.questions[idx].id] !== undefined
                      ? selectedAnswers[quiz.questions[idx].id] === quiz.questions[idx].correctAnswer
                        ? 'bg-emerald-400'
                        : 'bg-red-400'
                      : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 p-1 transition">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <h4 className="text-white text-[15px] font-medium mb-4 leading-relaxed">{q.question}</h4>

          <div className="space-y-2">
            {q.options.map((option, idx) => {
              let optionStyle = 'bg-white/5 border-white/10 text-slate-300 hover:border-violet-500/30 hover:bg-violet-500/10 cursor-pointer';
              if (answered) {
                if (idx === q.correctAnswer) {
                  optionStyle = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300';
                } else if (idx === selectedAnswers[q.id] && idx !== q.correctAnswer) {
                  optionStyle = 'bg-red-500/15 border-red-500/30 text-red-300';
                } else {
                  optionStyle = 'bg-white/3 border-white/5 text-slate-600';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(q.id, idx)}
                  disabled={answered}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition-all ${optionStyle} disabled:cursor-default`}
                >
                  <span className="font-medium mr-2 opacity-50">{String.fromCharCode(65 + idx)}.</span>
                  {option}
                  {answered && idx === q.correctAnswer && (
                    <CheckCircle size={16} className="inline ml-2 text-emerald-400" />
                  )}
                  {answered && idx === selectedAnswers[q.id] && idx !== q.correctAnswer && (
                    <XCircle size={16} className="inline ml-2 text-red-400" />
                  )}
                </button>
              );
            })}
          </div>

          {showExplanation && answered && (
            <div className={`mt-4 p-3 rounded-xl text-sm leading-relaxed ${
              isCorrect ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300' : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
            }`}>
              <p className="font-medium mb-1">{isCorrect ? '✅ Correct!' : '❌ Not quite.'}</p>
              <p className="opacity-80">{q.explanation}</p>
            </div>
          )}
        </div>

        {answered && (
          <div className="p-4 border-t border-white/5">
            <button
              onClick={nextQuestion}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
            >
              {currentQuestion < quiz.questions.length - 1 ? 'Next Question' : 'See Results'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Results
  if (quiz && showResults) {
    const score = Object.entries(selectedAnswers).filter(
      ([qId, ans]) => quiz.questions.find((q) => q.id === parseInt(qId))?.correctAnswer === ans
    ).length;
    const percentage = Math.round((score / quiz.questions.length) * 100);

    let resultEmoji = '🎉';
    let resultMessage = 'Excellent!';
    let resultColor = 'text-emerald-400';
    let barGradient = 'from-emerald-500 to-cyan-400';
    if (percentage < 40) {
      resultEmoji = '💪';
      resultMessage = "Keep practicing!";
      resultColor = 'text-red-400';
      barGradient = 'from-red-500 to-rose-400';
    } else if (percentage < 70) {
      resultEmoji = '👍';
      resultMessage = 'Good effort!';
      resultColor = 'text-amber-400';
      barGradient = 'from-amber-500 to-yellow-400';
    } else if (percentage < 90) {
      resultEmoji = '🌟';
      resultMessage = 'Great job!';
      resultColor = 'text-violet-400';
      barGradient = 'from-violet-500 to-indigo-400';
    }

    return (
      <div className="fixed bottom-6 right-6 w-[360px] glass rounded-2xl shadow-2xl shadow-violet-900/30 z-50 overflow-hidden animate-slide-up">
        <div className="p-6 text-center">
          <div className="text-5xl mb-3">{resultEmoji}</div>
          <h3 className={`text-xl font-bold mb-1 ${resultColor}`}>{resultMessage}</h3>
          <p className="text-slate-400 text-sm mb-4">
            You scored <strong className="text-white">{score}/{quiz.questions.length}</strong> ({percentage}%)
          </p>

          <div className="w-full bg-white/5 rounded-full h-3 mb-6">
            <div
              className={`h-3 rounded-full transition-all duration-1000 bg-gradient-to-r ${barGradient}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className="text-slate-600 text-xs mb-4">
            Performance saved. Future explanations will adapt to help you improve!
          </p>

          <button
            onClick={onClose}
            className="w-full bg-white/5 text-slate-300 py-2.5 rounded-xl text-sm font-medium hover:bg-white/10 transition border border-white/10"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return null;
}
