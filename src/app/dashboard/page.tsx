'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { Menu } from 'lucide-react';
import ChatMessage from '@/components/ChatMessage';
import PromptBar from '@/components/PromptBar';
import QuizPopup from '@/components/QuizPopup';
import Sidebar from '@/components/Sidebar';
import PerformancePanel from '@/components/PerformancePanel';
import { extractTextFromFile } from '@/lib/pdfExtractor';
import {
  saveQuizResult,
  getUserPerformance,
  generateAdaptivePrompt,
  type UserPerformance,
  type QuizResult,
} from '@/lib/performanceTracker';
import { generateQuestionPaperPdf, type QuestionPaperData } from '@/lib/questionPaperPdf';
import { generateCheatsheetPdf, type CheatsheetData } from '@/lib/cheatsheetPdf';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  pdfName?: string;
}

interface ChatSession {
  id: string;
  title: string;
  timestamp: string;
  messages: Message[];
  pdfContent?: string;
  topic?: string;
}

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  // Chat state
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfContent, setPdfContent] = useState<string | null>(null);
  const [currentTopic, setCurrentTopic] = useState<string>('General');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPerformance, setShowPerformance] = useState(false);

  // Quiz state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizContent, setQuizContent] = useState('');
  const [messageCountSinceQuiz, setMessageCountSinceQuiz] = useState(0);

  // Performance state
  const [userPerformance, setUserPerformance] = useState<UserPerformance | null>(null);

  // Tool generation state
  const [generatingTool, setGeneratingTool] = useState<'qp' | 'cheatsheet' | null>(null);

  // Load sessions from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ED-TEK_sessions');
      const savedCurrentId = localStorage.getItem('ED-TEK_currentSessionId');
      if (saved) {
        const parsed: ChatSession[] = JSON.parse(saved);
        setSessions(parsed);
        if (savedCurrentId) {
          const session = parsed.find((s) => s.id === savedCurrentId);
          if (session) {
            setCurrentSessionId(savedCurrentId);
            setMessages(session.messages);
            setPdfContent(session.pdfContent || null);
            setCurrentTopic(session.topic || 'General');
          }
        }
      }
    } catch (e) {
      console.error('Failed to load sessions:', e);
    }
    setHydrated(true);
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('ED-TEK_sessions', JSON.stringify(sessions));
      if (currentSessionId) {
        localStorage.setItem('ED-TEK_currentSessionId', currentSessionId);
      }
    } catch (e) {
      console.error('Failed to save sessions:', e);
    }
  }, [sessions, currentSessionId, hydrated]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Load performance data
  useEffect(() => {
    if (user) {
      getUserPerformance(user.uid).then(setUserPerformance).catch(console.error);
    }
  }, [user]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Trigger quiz after enough conversation
  useEffect(() => {
    if (messageCountSinceQuiz >= 6 && messages.length >= 4 && !showQuiz) {
      const content = pdfContent || messages.map((m) => m.content).join('\n');
      setQuizContent(content);
      setShowQuiz(true);
      setMessageCountSinceQuiz(0);
    }
  }, [messageCountSinceQuiz, messages, showQuiz, pdfContent]);

  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New chat',
      timestamp: new Date().toISOString(),
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setMessages([]);
    setPdfContent(null);
    setCurrentTopic('General');
    setMessageCountSinceQuiz(0);
    setShowQuiz(false);
  }, []);

  const selectSession = useCallback((id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (session) {
      setCurrentSessionId(id);
      setMessages(session.messages);
      setPdfContent(session.pdfContent || null);
      setCurrentTopic(session.topic || 'General');
    }
  }, [sessions]);

  const updateSessionMessages = useCallback((sessionId: string, msgs: Message[], title?: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, messages: msgs, title: title || s.title, pdfContent: pdfContent || s.pdfContent, topic: currentTopic }
          : s
      )
    );
  }, [pdfContent, currentTopic]);

  const handleSend = async (message: string, file?: File) => {
    if (!user) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: message.substring(0, 40) || 'New chat',
        timestamp: new Date().toISOString(),
        messages: [],
      };
      setSessions((prev) => [newSession, ...prev]);
      sessionId = newSession.id;
      setCurrentSessionId(sessionId);
    }

    // Handle file upload
    let extractedText = pdfContent;
    let pdfName: string | undefined;
    if (file) {
      try {
        extractedText = await extractTextFromFile(file);
        setPdfContent(extractedText);
        pdfName = file.name;

        // Detect topic from filename
        const topicFromFile = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        setCurrentTopic(topicFromFile);
      } catch (error) {
        console.error('Failed to extract file content:', error);
      }
    }

    const userMessage: Message = {
      role: 'user',
      content: message || `Analyze and explain the uploaded document: ${file?.name}`,
      pdfName,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsGenerating(true);
    setMessageCountSinceQuiz((prev) => prev + 1);

    // Update session title if it's the first message
    const isFirst = messages.length === 0;
    const title = isFirst ? (message || file?.name || 'New chat').substring(0, 40) : undefined;

    try {
      const adaptiveContext = generateAdaptivePrompt(userPerformance, currentTopic);

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          pdfContent: extractedText,
          adaptiveContext,
        }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message,
      };

      const updatedMessages = [...newMessages, assistantMessage];
      setMessages(updatedMessages);
      setMessageCountSinceQuiz((prev) => prev + 1);
      updateSessionMessages(sessionId, updatedMessages, title);

      // Trigger quiz popup after PDF upload + first response
      if (file && !showQuiz) {
        setTimeout(() => {
          setQuizContent(extractedText || message);
          setShowQuiz(true);
        }, 2000);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      const updatedMessages = [...newMessages, errorMessage];
      setMessages(updatedMessages);
      updateSessionMessages(sessionId, updatedMessages, title);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateQuestionPaper = async (content: string) => {
    if (generatingTool) return;
    setGeneratingTool('qp');
    try {
      const res = await fetch('/api/generate-question-paper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic: currentTopic }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (data.questionPaper) {
        await generateQuestionPaperPdf(data.questionPaper as QuestionPaperData);
      }
    } catch (error) {
      console.error('Failed to generate question paper:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I could not generate the question paper. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setGeneratingTool(null);
    }
  };

  const handleGenerateCheatsheet = async (content: string) => {
    if (generatingTool) return;
    setGeneratingTool('cheatsheet');
    try {
      const res = await fetch('/api/generate-cheatsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic: currentTopic }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (data.cheatsheet) {
        await generateCheatsheetPdf(data.cheatsheet as CheatsheetData);
      }
    } catch (error) {
      console.error('Failed to generate cheatsheet:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I could not generate the cheatsheet. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setGeneratingTool(null);
    }
  };

  const handleQuizComplete = async (result: {
    topic: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    weakAreas: string[];
    strongAreas: string[];
  }) => {
    if (!user) return;

    const quizResult: QuizResult = {
      ...result,
      timestamp: new Date().toISOString(),
    };

    try {
      await saveQuizResult(user.uid, quizResult);
      const updated = await getUserPerformance(user.uid);
      setUserPerformance(updated);
    } catch (error) {
      console.error('Failed to save quiz result:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch {
      console.error('Failed to sign out');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center mesh-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          <span className="text-slate-500 text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isEmptyChat = messages.length === 0;

  return (
    <div className="h-screen flex mesh-bg noise-bg overflow-hidden relative">
      {/* Sidebar */}
      <Sidebar
        chatSessions={sessions.map((s) => ({
          id: s.id,
          title: s.title,
          timestamp: s.timestamp,
        }))}
        currentSessionId={currentSessionId}
        onNewChat={createNewSession}
        onSelectSession={selectSession}
        onSignOut={handleSignOut}
        userName={user.displayName || user.email}
        onTogglePerformance={() => setShowPerformance(true)}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top bar */}
        <header className="flex items-center px-4 py-3 flex-shrink-0 border-b border-white/5">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-500 hover:text-slate-300 p-2 rounded-xl hover:bg-white/5 transition mr-2"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400 text-sm font-medium">ED-TEK AI</span>
          </div>
        </header>

        {/* Chat messages area */}
        <div className="flex-1 overflow-y-auto">
          {isEmptyChat ? (
            /* Empty state - modern centered greeting */
            <div className="h-full flex flex-col items-center justify-center px-4">
              <div className="animate-float mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-2xl shadow-violet-500/30 animate-pulse-glow">
                  <span className="text-3xl">🎓</span>
                </div>
              </div>
              <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
                What shall we <span className="text-gradient">learn</span> today?
              </h1>
              <p className="text-slate-500 text-base mt-1 mb-10 max-w-md text-center">
                Upload a PDF, ask a question, or explore any topic. I&apos;ll adapt to your level.
              </p>

              {/* Suggestion chips */}
              <div className="flex flex-wrap gap-3 max-w-lg justify-center">
                {[
                  { icon: '🧬', text: 'Explain DNA replication' },
                  { icon: '📐', text: 'Help me with calculus' },
                  { icon: '💻', text: 'Teach me Python basics' },
                  { icon: '🌍', text: 'World War II summary' },
                ].map((chip) => (
                  <button
                    key={chip.text}
                    onClick={() => handleSend(chip.text)}
                    className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl text-sm text-slate-300 hover:text-white hover:border-violet-500/30 transition-all hover:shadow-lg hover:shadow-violet-500/10 active:scale-95"
                  >
                    <span>{chip.icon}</span>
                    <span>{chip.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Messages */
            <div className="max-w-3xl mx-auto px-4 py-6">
              {messages.map((msg, idx) => (
                <ChatMessage
                  key={idx}
                  role={msg.role}
                  content={msg.content}
                  pdfName={msg.pdfName}
                />
              ))}
              {isGenerating && (
                <ChatMessage role="assistant" content="" isLoading />
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Prompt bar - pinned to bottom */}
        <div className={`flex-shrink-0 pb-4 ${isEmptyChat ? '' : 'pt-2'}`}>
          <PromptBar
            onSend={handleSend}
            disabled={isGenerating}
            placeholder={pdfContent ? 'Ask about the uploaded document...' : 'Ask ED-TEK'}
            onGenerateQuestionPaper={handleGenerateQuestionPaper}
            onGenerateCheatsheet={handleGenerateCheatsheet}
            generatingTool={generatingTool}
            pdfContent={pdfContent}
          />
        </div>
      </div>

      {/* Quiz Popup */}
      <QuizPopup
        isVisible={showQuiz}
        onClose={() => setShowQuiz(false)}
        onQuizComplete={handleQuizComplete}
        content={quizContent}
        topic={currentTopic}
        performanceContext={
          userPerformance
            ? `Overall score: ${userPerformance.overallScore}%, Quizzes taken: ${userPerformance.totalQuizzesTaken}`
            : undefined
        }
      />

      {/* Performance Panel */}
      <PerformancePanel
        isOpen={showPerformance}
        onClose={() => setShowPerformance(false)}
        performance={userPerformance}
      />
    </div>
  );
}
