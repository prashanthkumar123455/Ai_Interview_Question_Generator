import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const handler = async (req: any, res: any) => {
  const { question } = req.body;

  if (!question) {
    res.status(400).send("No question provided in the request");
    return;
  }

  // Check if API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    // Demo mode - return sample answer for testing
    const sampleAnswer = `This is a sample answer for the question: "${question}"

In a real interview, you would provide a comprehensive answer that demonstrates your understanding of the topic. The answer should include:

1. Clear explanation of the concept
2. Practical examples or use cases
3. Any relevant code snippets or implementations
4. Discussion of best practices or common pitfalls

This demo answer shows how the answer generation feature would work with a real Gemini API key.`;

    res.status(200).send(sampleAnswer);
    return;
  }

  try {
    const prompt = `Provide a comprehensive answer for this interview question: "${question}"

Please structure your answer to include:
1. A clear explanation of the concept
2. Practical examples or use cases
3. Code snippets if applicable
4. Best practices or common pitfalls to avoid

Make the answer detailed but concise, suitable for a technical interview.`;

    const temperature = 0.9 + Math.random() * 0.5;
    const topP = 0.7 + Math.random() * 0.25;
    const topK = Math.floor(30 + Math.random() * 50);
    const randomSeed = Math.floor(Math.random() * 1_000_000);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt + `\n\nRandomization seed: ${randomSeed}` }] }],
      generationConfig: { temperature, topP, topK },
    } as any);
    const response = await result.response;
    const text = response.text();

    res.status(200).send(text);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.message?.includes('API_KEY_INVALID')) {
      res.status(401).send("Invalid Gemini API key. Please check your API key in .env.local");
    } else if (error.message?.includes('QUOTA_EXCEEDED')) {
      res.status(429).send("Rate limit exceeded. Please try again later.");
    } else if (error.message?.includes('PERMISSION_DENIED')) {
      res.status(403).send("Permission denied. Please check your API key permissions.");
    } else {
      res.status(500).send(error.message || "Something went wrong");
    }
  }
};

export default handler;
