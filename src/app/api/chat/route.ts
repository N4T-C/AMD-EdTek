import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 });
    }

    const { messages, pdfContent, adaptiveContext } = await request.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 });
    }

    let systemPrompt = `You are ED-TEK AI — a patient, encouraging, and highly knowledgeable tutor.
Your goal is to help students understand concepts deeply, not just give answers.
- Use clear explanations with examples
- Break complex topics into digestible parts
- Encourage the student when they're struggling
- Format your responses with markdown for readability (use headers, bullet points, code blocks as appropriate)
- If a student uploads a PDF or document, analyze it thoroughly and explain the content`;

    if (adaptiveContext) {
      systemPrompt += `\n\nAdaptive teaching context: ${adaptiveContext}`;
    }

    if (pdfContent) {
      systemPrompt += `\n\nThe student has uploaded a document with the following content. Use this as context for your responses:\n\n---\n${pdfContent.substring(0, 25000)}\n---`;
    }

    const groqMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((msg: { role: string; content: string }) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      })),
    ];

    const res = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: groqMessages,
        temperature: 0.7,
        max_tokens: 4096,
      }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      console.error('Groq API error:', res.status, errorData);
      return NextResponse.json(
        { error: `AI service error (${res.status}): ${errorData}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const responseText = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({
      message: responseText,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Chat API error:', errMsg);
    return NextResponse.json(
      { error: `Failed to generate response: ${errMsg}` },
      { status: 500 }
    );
  }
}
