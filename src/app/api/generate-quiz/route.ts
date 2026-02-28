import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 });
    }

    const { content, topic, difficulty, performanceContext } = await request.json();

    if (!content) {
      return NextResponse.json({ error: 'Content is required to generate a quiz' }, { status: 400 });
    }

    let difficultyInstruction = '';
    if (performanceContext) {
      difficultyInstruction = `\nAdapt difficulty based on this student profile: ${performanceContext}`;
    } else if (difficulty) {
      difficultyInstruction = `\nDifficulty level: ${difficulty}`;
    }

    const prompt = `Based on the following content, generate a quiz with exactly 5 multiple-choice questions.
${difficultyInstruction}

Content/Topic: ${content.substring(0, 15000)}

You MUST respond with ONLY valid JSON in this exact format, no other text:
{
  "topic": "${topic || 'General'}",
  "questions": [
    {
      "id": 1,
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}

Rules:
- Generate exactly 5 questions
- Each question must have exactly 4 options
- correctAnswer is the 0-based index of the correct option
- Questions should test understanding, not just memorization
- Include a mix of easy, medium, and hard questions
- Provide clear, brief explanations for each answer`;

    const res = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: 'You are a quiz generator. Respond ONLY with valid JSON, no markdown, no extra text.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
        max_tokens: 3000,
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error('Groq quiz error:', res.status, errorData);
      return NextResponse.json(
        { error: `AI service error (${res.status})` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const responseText = data.choices?.[0]?.message?.content || '';

    // Extract JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse quiz response');
    }

    const quiz = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      quiz,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Quiz generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz. Please try again.' },
      { status: 500 }
    );
  }
}
