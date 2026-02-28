# 🎓 ED-TEK

An AI-powered learning assistant built with Next.js and Google Gemini. Upload PDFs, ask questions, and take adaptive quizzes — all in a ChatGPT-style interface.

## Features

- **AI Chat** — Conversational learning powered by Gemini 2.0 Flash
- **PDF Upload** — Upload PDFs or text files and ask questions about their content
- **Adaptive Quizzes** — Auto-generated MCQ quizzes that adapt to your performance
- **Performance Tracking** — Quiz history, mastery levels, and per-topic analytics stored in Firestore
- **Chat Persistence** — Conversations persist via localStorage across page reloads
- **Auth** — Email/password and Google sign-in via Firebase Authentication

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| AI | Google Gemini 2.0 Flash (`@google/generative-ai`) |
| Auth & DB | Firebase Authentication + Cloud Firestore |
| PDF Parsing | pdfjs-dist (client-side) |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with Authentication and Firestore enabled
- A Google AI API key ([Google AI Studio](https://aistudio.google.com/apikey))

### Installation

```bash
git clone <repo-url>
cd smart_learn
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

GOOGLE_AI_API_KEY=your_google_ai_api_key
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Root redirect (auth gate)
│   ├── layout.tsx            # Root layout with AuthProvider
│   ├── globals.css           # Global styles (warm cream theme)
│   ├── login/page.tsx        # Login / Sign-up page
│   ├── dashboard/page.tsx    # Main chat interface
│   └── api/
│       ├── chat/route.ts         # Gemini chat endpoint
│       └── generate-quiz/route.ts # Gemini quiz generation endpoint
├── components/
│   ├── ChatMessage.tsx       # Chat bubble with markdown rendering
│   ├── PromptBar.tsx         # Input bar with file attachment
│   ├── Sidebar.tsx           # Chat history & navigation
│   ├── QuizPopup.tsx         # Interactive quiz modal
│   └── PerformancePanel.tsx  # Performance analytics modal
├── contexts/
│   └── AuthContext.tsx       # Firebase auth context
└── lib/
    ├── firebase.ts           # Firebase app initialization
    ├── pdfExtractor.ts       # Client-side PDF text extraction
    └── performanceTracker.ts # Firestore quiz result storage & adaptive prompts
```

## How It Works

1. **Sign in** with email/password or Google OAuth
2. **Chat** with the AI about any topic — it responds like a tutor
3. **Upload a PDF** via the attachment button to ask questions about its content
4. **Take quizzes** — after a few messages the AI offers an adaptive quiz
5. **Track progress** — view per-topic mastery, trends, and quiz history in the performance panel

## License

MIT
