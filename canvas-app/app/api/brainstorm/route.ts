import { NextRequest, NextResponse } from "next/server";
import { geminiModel } from "@/lib/gemini";

export async function GET() {
  try {
    const result = await geminiModel.generateContent("Say 'The whiteboard AI is now active!'");
    return NextResponse.json({ message: result.response.text() });
  } catch (error: any) {
    return NextResponse.json({ 
      error: error.message, 
      tip: "Please ensure the 'Generative Language API' is ENABLED and you have RESTARTED the terminal." 
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;
    if (!audioFile) return NextResponse.json({ error: "No audio" }, { status: 400 });

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const result = await geminiModel.generateContent([
      { inlineData: { mimeType: audioFile.type || "audio/webm", data: base64Audio } },
      { text: "Identify the main topics in this audio. Group thoughts. Return ONLY JSON: [{topic, content, color}]." },
    ]);

    const text = result.response.text();
    const jsonString = text.replace(/```json|```/g, "").trim();
    return NextResponse.json({ thoughts: JSON.parse(jsonString) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
