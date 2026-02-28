import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 });
    }

    const { content, topic } = await request.json();

    if (!content && !topic) {
      return NextResponse.json(
        { error: 'Content or topic is required to generate a question paper' },
        { status: 400 }
      );
    }

    const sourceText = content ? content.substring(0, 20000) : topic;

    const prompt = `Based on the following content/topic, generate a comprehensive question paper with 10-20 questions.

Content/Topic: ${sourceText}

You MUST respond with ONLY valid JSON in this exact format, no other text:
{
  "title": "Question Paper",
  "subject": "Subject name derived from the content",
  "duration": "2 Hours",
  "totalMarks": 50,
  "instructions": [
    "Attempt all questions.",
    "Each section carries the marks indicated."
  ],
  "sections": [
    {
      "name": "Section A - Short Answer Questions",
      "description": "Answer in 1-2 sentences",
      "questions": [
        {
          "number": 1,
          "text": "Question text here?",
          "marks": 2,
          "type": "short"
        }
      ]
    },
    {
      "name": "Section B - Descriptive Questions",
      "description": "Answer in detail",
      "questions": [
        {
          "number": 6,
          "text": "Explain in detail...",
          "marks": 5,
          "type": "long"
        }
      ]
    }
  ]
}

Rules:
- Generate 10-20 questions total across 2-3 sections
- Section A: 5-8 short answer questions (2 marks each)
- Section B: 3-5 descriptive questions (5 marks each) 
- Section C (optional): 2-3 long essay/application questions (8-10 marks each)
- Total marks should add up correctly
- Questions should cover all major topics from the content
- Include a mix of knowledge, understanding, and application questions
- Questions should be clear and unambiguous
- Number questions sequentially across sections`;

    const res = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert academic question paper creator. Respond ONLY with valid JSON, no markdown, no extra text.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
        max_tokens: 4096,
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error('Groq question paper error:', res.status, errorData);
      return NextResponse.json(
        { error: `AI service error (${res.status})` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const responseText = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('Failed to extract JSON from response:', responseText);
      return NextResponse.json({ error: 'Failed to parse question paper' }, { status: 500 });
    }

    const questionPaper = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      questionPaper,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Question paper API error:', errMsg);
    return NextResponse.json(
      { error: `Failed to generate question paper: ${errMsg}` },
      { status: 500 }
    );
  }
}
