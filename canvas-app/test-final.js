const { GoogleGenerativeAI } = require("@google/generative-ai");
const key = "AIzaSyCY5n0Xi7liGIbVcQndv3AXqLT7biDTjIU"; // From .env.local
const genAI = new GoogleGenerativeAI(key);

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const res = await model.generateContent("Say 'it works'");
    console.log("RESULT:", res.response.text());
  } catch (err) {
    console.log("ERROR:", err.message);
  }
}
test();
