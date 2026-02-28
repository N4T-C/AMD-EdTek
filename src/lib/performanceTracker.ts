import { db } from './firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
} from 'firebase/firestore';

export interface QuizResult {
  topic: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timestamp: string;
  weakAreas: string[];
  strongAreas: string[];
}

export interface TopicPerformance {
  topic: string;
  totalAttempts: number;
  averageScore: number;
  lastScore: number;
  trend: 'improving' | 'declining' | 'stable';
  mastery: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface UserPerformance {
  userId: string;
  quizHistory: QuizResult[];
  topicPerformance: Record<string, TopicPerformance>;
  overallScore: number;
  totalQuizzesTaken: number;
  lastUpdated: string;
}

function calculateMastery(avgScore: number): TopicPerformance['mastery'] {
  if (avgScore >= 90) return 'expert';
  if (avgScore >= 70) return 'advanced';
  if (avgScore >= 50) return 'intermediate';
  return 'beginner';
}

function calculateTrend(scores: number[]): TopicPerformance['trend'] {
  if (scores.length < 2) return 'stable';
  const recent = scores.slice(-3);
  const avg1 = recent.slice(0, Math.ceil(recent.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(recent.length / 2);
  const avg2 = recent.slice(Math.ceil(recent.length / 2)).reduce((a, b) => a + b, 0) / (recent.length - Math.ceil(recent.length / 2));
  if (avg2 - avg1 > 5) return 'improving';
  if (avg1 - avg2 > 5) return 'declining';
  return 'stable';
}

export async function saveQuizResult(userId: string, result: QuizResult): Promise<void> {
  const userPerfRef = doc(db, 'userPerformance', userId);
  const docSnap = await getDoc(userPerfRef);

  if (!docSnap.exists()) {
    const newPerf: UserPerformance = {
      userId,
      quizHistory: [result],
      topicPerformance: {
        [result.topic]: {
          topic: result.topic,
          totalAttempts: 1,
          averageScore: result.percentage,
          lastScore: result.percentage,
          trend: 'stable',
          mastery: calculateMastery(result.percentage),
        },
      },
      overallScore: result.percentage,
      totalQuizzesTaken: 1,
      lastUpdated: new Date().toISOString(),
    };
    await setDoc(userPerfRef, newPerf);
  } else {
    const data = docSnap.data() as UserPerformance;
    const topicPerf = data.topicPerformance[result.topic];
    const allScoresForTopic = data.quizHistory
      .filter((q) => q.topic === result.topic)
      .map((q) => q.percentage);
    allScoresForTopic.push(result.percentage);

    const newAvg = allScoresForTopic.reduce((a, b) => a + b, 0) / allScoresForTopic.length;

    const updatedTopicPerf: TopicPerformance = {
      topic: result.topic,
      totalAttempts: (topicPerf?.totalAttempts || 0) + 1,
      averageScore: Math.round(newAvg),
      lastScore: result.percentage,
      trend: calculateTrend(allScoresForTopic),
      mastery: calculateMastery(newAvg),
    };

    const allHistory = [...data.quizHistory, result];
    const overallAvg = allHistory.reduce((a, b) => a + b.percentage, 0) / allHistory.length;

    await updateDoc(userPerfRef, {
      quizHistory: arrayUnion(result),
      [`topicPerformance.${result.topic}`]: updatedTopicPerf,
      overallScore: Math.round(overallAvg),
      totalQuizzesTaken: data.totalQuizzesTaken + 1,
      lastUpdated: new Date().toISOString(),
    });
  }
}

export async function getUserPerformance(userId: string): Promise<UserPerformance | null> {
  const userPerfRef = doc(db, 'userPerformance', userId);
  const docSnap = await getDoc(userPerfRef);
  if (!docSnap.exists()) return null;
  return docSnap.data() as UserPerformance;
}

export function getWeakTopics(performance: UserPerformance): TopicPerformance[] {
  return Object.values(performance.topicPerformance)
    .filter((t) => t.averageScore < 60)
    .sort((a, b) => a.averageScore - b.averageScore);
}

export function getStrongTopics(performance: UserPerformance): TopicPerformance[] {
  return Object.values(performance.topicPerformance)
    .filter((t) => t.averageScore >= 70)
    .sort((a, b) => b.averageScore - a.averageScore);
}

export function generateAdaptivePrompt(performance: UserPerformance | null, topic: string): string {
  if (!performance) {
    return `The user is new. Teach the topic "${topic}" from fundamentals with clear explanations and examples.`;
  }

  const topicPerf = performance.topicPerformance[topic];
  if (!topicPerf) {
    return `The user hasn't studied "${topic}" before. Start from basics with clear step-by-step explanations.`;
  }

  const weakTopics = getWeakTopics(performance);
  const weakList = weakTopics.map((t) => t.topic).join(', ');

  switch (topicPerf.mastery) {
    case 'beginner':
      return `The user struggles with "${topic}" (avg score: ${topicPerf.averageScore}%, trend: ${topicPerf.trend}). Use very simple language, lots of examples, and break concepts into tiny steps. Their weak areas: ${weakList || 'none identified yet'}.`;
    case 'intermediate':
      return `The user has moderate understanding of "${topic}" (avg score: ${topicPerf.averageScore}%, trend: ${topicPerf.trend}). Provide clear explanations with moderate complexity. Focus on connecting concepts. Weak areas: ${weakList || 'none'}.`;
    case 'advanced':
      return `The user has good grasp of "${topic}" (avg score: ${topicPerf.averageScore}%, trend: ${topicPerf.trend}). You can use more technical language and cover edge cases. Weak areas to note: ${weakList || 'none'}.`;
    case 'expert':
      return `The user excels at "${topic}" (avg score: ${topicPerf.averageScore}%). Challenge them with advanced concepts, nuances, and real-world applications.`;
    default:
      return `Teach "${topic}" at a suitable level.`;
  }
}
