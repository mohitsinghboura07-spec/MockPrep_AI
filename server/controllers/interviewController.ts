import { Request, Response } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import * as fs from "fs";
import * as path from "path";

// Log file helper
function logErrorToFile(context: string, error: any) {
  try {
    const errorMsg = `[${new Date().toISOString()}] CONTEXT: ${context}\nERROR: ${error.message}\nSTACK: ${error.stack}\n\n`;
    fs.appendFileSync(path.join(process.cwd(), "server.log"), errorMsg);
  } catch (e) {
    console.error("Failed to write to server.log", e);
  }
}

let aiInstance: GoogleGenAI | null = null;

function getGoogleGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key_here" || apiKey === "MY_GEMINI_API_KEY") {
    console.error("DEBUG ERROR: GEMINI_API_KEY is missing or contains placeholder value.");
    throw new Error("GEMINI_API_KEY is not defined or is an unconfigured placeholder in the environment. Please add your real key.");
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

/**
 * Generate Interview Questions
 * POST /api/generate-questions
 */
export async function generateQuestions(req: Request, res: Response): Promise<void> {
  console.log("INFO: Started generateQuestions request with body:", req.body);
  try {
    const { jobDescription, interviewType, count } = req.body;

    if (!jobDescription || !jobDescription.trim()) {
      console.warn("WARN: Missing job description in request body.");
      res.status(400).json({ error: "Job description is required." });
      return;
    }

    const typeStr = interviewType || "Technical";
    const questionCount = Math.min(Math.max(parseInt(count, 10) || 5, 1), 15);

    console.log(`INFO: Initializing GoogleGenAI for ${questionCount} questions of type: ${typeStr}`);
    
    let ai;
    try {
      ai = getGoogleGenAI();
    } catch (keyErr: any) {
      console.error("ERROR: AI client initialization failed:", keyErr.message);
      res.status(500).json({
        error: "Google Gemini API Configuration Error",
        details: keyErr.message,
        suggestion: "Please set a valid GEMINI_API_KEY in your secrets or .env file."
      });
      return;
    }

    const prompt = `You are an expert interviewer. Based on this job description: "${jobDescription}", generate ${questionCount} different, specific, and professional ${typeStr} interview questions. Return them strictly as a JSON array of strings. Do not include extra commentary outside the json structure.`;
    
    console.log("INFO: Invoking ai.models.generateContent with prompt length:", prompt.length);
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A single complete, realistic, and highly professional interview question tailored precisely to the job description and interview type.",
          },
        },
      },
    });

    const textContent = response.text;
    console.log("DEBUG: Raw model response received:", textContent);

    if (!textContent || !textContent.trim()) {
      console.error("ERROR: Gemini model returned an empty or undefined response.");
      throw new Error("Gemini returned an empty response. Please try again.");
    }

    let cleanedText = textContent.trim();
    if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText.replace(/^```(json)?\s*/i, "");
      cleanedText = cleanedText.replace(/\s*```$/, "");
    }

    let questions: string[] = [];
    try {
      questions = JSON.parse(cleanedText);
    } catch (parseErr: any) {
      console.error("ERROR: Failed to parse Gemini response as JSON. Cleaned response was:", cleanedText);
      throw new Error(`Failed to parse AI response. Raw payload: ${cleanedText}`);
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      console.warn("WARN: Gemini response parsed successfully but is empty or not an array. Falling back to default list.");
      questions = [
        "Can you describe your background and why you are interested in this position?",
        "What are your core strengths and how do they align with this target job function?",
        "Tell me about a difficult technical or situational problem you solved on a recent project."
      ];
    }

    // Clean any empty, null or undefined elements
    questions = questions
      .map(q => (q ? String(q).trim() : ""))
      .filter(q => q.length > 0);

    console.log(`INFO: Successfully extracted and sanitized ${questions.length} questions.`);
    res.json({ questions });
  } catch (error: any) {
    console.error("ERROR: generateQuestions controller failed:", error);
    logErrorToFile("generateQuestions", error);
    res.status(500).json({
      error: "Failed to generate interview questions. Please verify your config and try again.",
      details: error.message || String(error),
    });
  }
}

/**
 * Evaluate Answers
 * POST /api/evaluate-answers
 */
export async function evaluateAnswers(req: Request, res: Response): Promise<void> {
  console.log("INFO: Started evaluateAnswers request with questions length:", req.body.questions?.length);
  try {
    const { questions, answers } = req.body;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      console.warn("WARN: Missing questions list in request body.");
      res.status(400).json({ error: "Questions array is required." });
      return;
    }

    if (!answers || !Array.isArray(answers)) {
      console.warn("WARN: Missing answers list in request body.");
      res.status(400).json({ error: "Answers array is required." });
      return;
    }

    // Prepare questions & answers pairing with fallback for missing/empty answers
    const pairings = questions.map((q, index) => {
      let ans = answers[index];
      if (ans === undefined || ans === null) {
        ans = "";
      } else {
        ans = String(ans);
      }
      return {
        question: q ? String(q).trim() : `Question ${index + 1}`,
        answer: ans.trim(),
      };
    });

    console.log(`INFO: Evaluation pairings built for ${pairings.length} items. Initializing GoogleGenAI client.`);
    
    let ai;
    try {
      ai = getGoogleGenAI();
    } catch (keyErr: any) {
      console.error("ERROR: AI client initialization failed during evaluation:", keyErr.message);
      res.status(500).json({
        error: "Google Gemini API Configuration Error",
        details: keyErr.message,
        suggestion: "Please set a valid GEMINI_API_KEY in your secrets or .env file."
      });
      return;
    }
    
    // Construct interactive prompt for the matching array of questions & answers
    const formattedPairings = pairings
      .map((p, idx) => `[Question ${idx + 1}]: ${p.question}\n[User Answer ${idx + 1}]: ${p.answer || "(No answer provided)"}`)
      .join("\n\n");

    const prompt = `You are an expert interviewer and career coach. Evaluate the following interview answers relative to the corresponding questions.
For each question and answer pair, provide:
1. The exact same question
2. The user's answer
3. A realistic score from 0 to 10 (be constructive and robust: assign 0 if empty or entirely off-topic, assign higher score for answers with strong structure, detailed examples, or depth)
4. Positive feedback noting the strengths of the response
5. Actionable improvement tips detailing how to enrich the response

Response should follow the requested format exactly.

Questions and Answers evaluation details:
${formattedPairings}`;

    console.log("INFO: Requesting answer evaluation from gemini-3.5-flash...");
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            results: {
              type: Type.ARRAY,
              description: "The list of evaluated interview responses",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The original interview question" },
                  answer: { type: Type.STRING, description: "The answer provided by the candidate" },
                  score: { type: Type.INTEGER, description: "An integer score out of 10 representing answer quality" },
                  feedback: { type: Type.STRING, description: "Direct encouragement and constructive breakdown of positive aspects" },
                  improvement: { type: Type.STRING, description: "Specific technical, strategic, or communication improvement guidelines" },
                },
                required: ["question", "answer", "score", "feedback", "improvement"],
              },
            },
          },
          required: ["results"],
        },
      },
    });

    const textContent = response.text;
    console.log("DEBUG: Raw assessment JSON string received:", textContent);

    if (!textContent || !textContent.trim()) {
      console.error("ERROR: Empty text returned from evaluation Gemini invocation.");
      throw new Error("No evaluation generated from the AI model.");
    }

    let cleanedText = textContent.trim();
    if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText.replace(/^```(json)?\s*/i, "");
      cleanedText = cleanedText.replace(/\s*```$/, "");
    }

    let evaluationObj: any = null;
    try {
      evaluationObj = JSON.parse(cleanedText);
    } catch (parseErr: any) {
      console.error("ERROR: Failed to parse assessment response as JSON. Text content was:", cleanedText);
      throw new Error(`Failed to parse AI evaluation JSON: ${cleanedText}`);
    }

    // Post-processing to enforce fallbacks in case of undefined properties or empty arrays
    if (!evaluationObj || !evaluationObj.results || !Array.isArray(evaluationObj.results)) {
      console.warn("WARN: Evaluation JSON structure invalid or missing results array. Synthesizing safe fallback model output.");
      evaluationObj = {
        results: pairings.map((p) => ({
          question: p.question,
          answer: p.answer,
          score: p.answer ? 5 : 0,
          feedback: "We received your response draft. Clear outline of background details is positive.",
          improvement: "Try to structure your answer using the STAR methodology (Situation, Task, Action, Result) to provide key performance details."
        }))
      };
    } else {
      // Ensure each item in the results matches expected schema parameters
      evaluationObj.results = evaluationObj.results.map((item: any, idx: number) => {
        const matchingPairing = pairings[idx] || { question: "General Interview Question", answer: "" };
        return {
          question: String(item.question || matchingPairing.question).trim(),
          answer: String(item.answer || matchingPairing.answer).trim(),
          score: typeof item.score === "number" ? Math.min(Math.max(item.score, 0), 10) : (item.answer ? 5 : 0),
          feedback: String(item.feedback || "Your response was recorded successfully.").trim(),
          improvement: String(item.improvement || "To improve, add more context with specific examples.").trim()
        };
      });
    }

    console.log("INFO: Assessment successfully parsed and polished. Returning results.");
    res.json(evaluationObj);
  } catch (error: any) {
    console.error("ERROR: evaluateAnswers controller failed with exception:", error);
    logErrorToFile("evaluateAnswers", error);
    res.status(500).json({
      error: "Failed to evaluate solutions. Please try resubmitting.",
      details: error.message || String(error),
    });
  }
}
