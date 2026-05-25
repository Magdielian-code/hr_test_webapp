import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is missing. Check your .env.local file.' }, 
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const { jobTitle } = await req.json();

    if (!jobTitle || jobTitle.trim() === '') {
      return NextResponse.json({ error: 'Job title is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `You are an expert technical recruiter. Generate exactly 3 thoughtful, role-specific interview questions for a ${jobTitle}. 
    Return ONLY a valid JSON array of strings. Do not use markdown formatting or include any other text.
    Example format: ["Question 1", "Question 2", "Question 3"]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const questions = JSON.parse(cleanedText);

    return NextResponse.json({ questions });``
  } catch (error: any) {
    console.error('Backend Error:', error.message);
    return NextResponse.json(
      { error: `Backend Error: ${error.message}` }, 
      { status: 500 }
    );
  }
}