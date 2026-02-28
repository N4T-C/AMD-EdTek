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
        { error: 'Content or topic is required to generate a cheatsheet' },
        { status: 400 }
      );
    }

    const sourceText = content ? content.substring(0, 20000) : topic;

    const prompt = `Based on the following content/topic, generate a compact and comprehensive cheatsheet covering all the important points.

Content/Topic: ${sourceText}

You MUST respond with ONLY valid JSON in this exact format, no other text:
{
  "title": "Cheatsheet: Topic Name",
  "subject": "Subject name",
  "sections": [
    {
      "heading": "Section Heading",
      "keyPoints": [
        "Key point 1 — concise explanation",
        "Key point 2 — concise explanation"
      ],
      "formulas": [
        "E = mc²",
        "F = ma"
      ],
      "definitions": [
        { "term": "Term", "meaning": "Concise definition" }
      ],
      "tips": [
        "Quick tip or mnemonic"
      ]
    }
  ]
}

Rules:
- Make it COMPACT — this is a cheatsheet, not a textbook
- Cover ALL major topics from the content
- Use short, clear phrases — no long sentences
- Include formulas where relevant (use text notation for math)
- Include key definitions for important terms
- Add memory tips or mnemonics where helpful
- Organize into logical sections (5-8 sections)
- Each section should have 3-6 key points
- formulas, definitions, and tips arrays are optional per section — only include when relevant
- Prioritize the most exam-relevant and frequently tested content`;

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
            content: 'You are an expert study material creator. Create the most compact, high-value cheatsheets. Respond ONLY with valid JSON, no markdown, no extra text.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 4096,
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error('Groq cheatsheet error:', res.status, errorData);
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
      return NextResponse.json({ error: 'Failed to parse cheatsheet' }, { status: 500 });
    }

    const cheatsheet = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      cheatsheet,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Cheatsheet API error:', errMsg);
    return NextResponse.json(
      { error: `Failed to generate cheatsheet: ${errMsg}` },
      { status: 500 }
    );
  }
}
