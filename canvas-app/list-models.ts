import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, ".env.local") });

async function list() {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) {
    console.error("Missing API Key");
    return;
  }
  const genAI = new GoogleGenerativeAI(key);
  try {
    // Note: listModels is not always available in all SDK versions/configs, 
    // but we can try common alternatives or just hunt for the right name.
    console.log("Checking models...");
    // Let's just try to brute-force a few common ones with a simple prompt
    const models = ["gemini-1.5-flash-latest", "gemini-1.5-flash", "gemini-2.0-flash-exp"];
    for (const m of models) {
      try {
        const model = genAI.getGenerativeModel({ model: m });
        const res = await model.generateContent("hi");
        console.log(`Model ${m} WORKS:`, res.response.text());
        process.exit(0);
      } catch (e: any) {
        console.log(`Model ${m} FAILED:`, e.message.substring(0, 100));
      }
    }
  } catch (err) {
    console.error("Error:", err);
  }
}
list();
