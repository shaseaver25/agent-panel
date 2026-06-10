import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, ".env.local") });

async function test() {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  console.log("Testing API Key:", key ? `${key.substring(0, 5)}...` : "MISSING");
  
  if (!key) return;

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hello, are you working?");
    console.log("Response:", result.response.text());
  } catch (err) {
    console.error("Gemini Error:", err);
  }
}

test();
