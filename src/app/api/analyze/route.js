import { NextResponse } from 'next/server';
import {requireWorkspace,paidWorkspace} from '@/lib/guard';
import {safeFetchText} from '@/lib/safeFetch';
import clientPromise from '@/lib/mongodb';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const {workspaceId}=await paidWorkspace();
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // 1. Fetch website content safely
    let textContent = '';
    try {
      const {html}=await safeFetchText(url);
      textContent = html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').substring(0, 12000);
    } catch (fetchError) {
      return NextResponse.json({ error: 'Failed to fetch the target website URL. Ensure it is publicly accessible.' }, { status: 400 });
    }

    // 2. Initialize Gemini API
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL||'gemini-3.8-flash' });

    // Structured prompt requesting clear markdown headings
    const prompt = `You are an expert digital marketing strategist. Analyze the website content below (${url}) and provide structured, actionable marketing strategies. 

You MUST use these exact markdown headers for the sections:
## 🎯 Target Audience Breakdown
## 🔍 SEO Recommendations & Keywords
## 📱 Social Media & Content Marketing Plan
Website Content:
${textContent}`;

    const geminiResponse = await model.generateContent(prompt);
    const analysisResult = geminiResponse.response.text();

    // 3. Save to MongoDB
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB||'marketing_os'); 
    const collection = db.collection('analyses');

    const document = { workspaceId,
      url,
      analysis: analysisResult,
      createdAt: new Date(),
    };

    const result = await collection.insertOne(document);

    return NextResponse.json({
      success: true,
      id: result.insertedId,
      analysis: analysisResult,
    });
  } catch (error) {
    console.error('Error in analyze route:', error);
    return NextResponse.json({ error: 'Internal Server Error: ' + error.message }, { status: error.status||500 });
  }
}

export async function GET() {
  try {
    const client = await clientPromise;
    const {workspaceId}=await requireWorkspace(); const db = client.db(process.env.MONGODB_DB||'marketing_os');
    const collection = db.collection('analyses');

    const analyses = await collection
      .find({workspaceId})
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    return NextResponse.json({ success: true, analyses });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: error.status||500 });
  }
}