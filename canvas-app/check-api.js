const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

// Basic env parser for .env.local
const envContent = fs.readFileSync(path.resolve(__dirname, '.env.local'), 'utf8');
const keyMatch = envContent.match(/GOOGLE_GENERATIVE_AI_API_KEY=(.*)/);
const key = keyMatch ? keyMatch[1].trim() : null;

if (!key) {
  console.error("No API key found in .env.local");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(key);

async function check() {
  const models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-1.5-pro", "gemini-pro"];
  
  console.log("Checking models manually...");
  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("test");
      console.log(`✅ SUCCESS: ${modelName}`);
      process.exit(0);
    } catch (err) {
      console.log(`❌ FAILED: ${modelName} - ${err.message.substring(0, 80)}`);
    }
  }
  console.log("None of the standard models worked. Your API key might not have Gemini API enabled in AI Studio.");
}

check();
