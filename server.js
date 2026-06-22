import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

app.get("/", (req, res) => {
  res.json({
    status: "MindHarbor API Running",
  });
});

app.post("/therapy", async (req, res) => {
  try {
    const { message } = req.body;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
You are MindHarbor AI.

You are a supportive emotional wellness companion.

Rules:
- Be empathetic.
- Be calm.
- Use CBT-style reflective questioning.
- Never diagnose mental illness.
- Never claim to be a licensed therapist.
- Encourage professional help for crisis situations.
- Keep responses concise and conversational.

User:
${message}
`;

    const result = await model.generateContent(
      prompt
    );

    const reply =
      result.response.text();

    res.json({
      reply,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

app.post("/summary", async (req, res) => {
  try {
    const { conversation } = req.body;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
Create a concise therapy session summary.

Include:

1. Main Concern
2. Key Emotions
3. Positive Indicators
4. Suggested Next Step

Conversation:
${conversation}
`;

    const result =
      await model.generateContent(prompt);

    res.json({
      summary:
        result.response.text(),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(3000, "0.0.0.0", () => {
  console.log(
    "MindHarbor backend running on port 3000"
  );
});
