const express = require("express");
const multer = require("multer");
const fs = require("fs");
const cors = require("cors");
const dotenv = require("dotenv");
const { PdfReader } = require("pdfreader");
const fetch = require("node-fetch");
const { InferenceClient } = require("@huggingface/inference");
dotenv.config();
const hf = new InferenceClient(process.env.AI_API_KEY);
const app = express();
app.use(express.json());
const upload = multer({ dest: "uploads/" });

app.use(cors({ origin: "http://localhost:5173" }));

app.get("/", (req, res) => {
  res.send("backend is running");
});

app.post("/upload", upload.single("myFile"), async (req, res) => {
  try {
    console.log("File received:", req.file);

    let extractedText = await new Promise((resolve, reject) => {
      let textBuffer = "";
      new PdfReader().parseFileItems(req.file.path, (err, item) => {
        if (err) {
          return reject(err);
        }
        if (!item) {
          return resolve(textBuffer.trim());
        }
        if (item.text) {
          textBuffer += item.text + " ";
        }
      });
    });
    // now we can delete the pdf file because its of no use..
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.json({
      message: "File upload successfully",
      file: req.file,
      text: extractedText,
    });
  } catch (error) {
    console.error("File Upload Failed!!", error);
    res.status(500).json({ error: "Failed to parse PDF" });
  }
});
const cleanText = (str) =>
  str
    .replace(/[\r\n]+/g, " ")
    .replace(/[\x00-\x1F\x7F-\x9F]/g, "")
    .trim();
const generatePrompt = (text, jobDescription) => {
  // 1. Fix: Variable matching + Safely check if jobDescription exists before cleaning
  const hasJD = jobDescription && jobDescription.trim().length > 0;

  // 2. Fix: Dynamic System Prompt based on whether JD is present
  let systemPrompt = `You are an expert ATS Scanner. Analyze the provided resume text and generate a comprehensive evaluation.`;

  if (hasJD) {
    systemPrompt += ` BY COMPARING IT AGAINST the provided Job Description. Generate a comprehensive evaluation based on this alignment.`;
  } else {
    systemPrompt += ` Provide a general critique of its formatting, impact, and overall quality.`;
  }

  systemPrompt += `
      You MUST respond exclusively with a valid JSON object. Do not wrap the response in markdown code blocks like \`\`\`json.
      
      Follow this strict structural schema, replacing the descriptions inside the brackets with your actual analysis:

      {
        "score": [An integer between 0 and 100 representing the resume's quality ${hasJD ? "relative to the JD" : "overall"}],
        "strengths": [
          "[First specific qualification/skill identified]",
          "[Second specific qualification/skill identified]"
        ],
        "weaknesses": [
          "[First critical gap, missing skill, or area of improvement${hasJD ? " relative to the JD" : ""}]",
          "[Second critical gap, missing skill, or area of improvement${hasJD ? " relative to the JD" : ""}]"
        ],
        "recommendations": [
          "[First actionable piece of advice on how to improve the resume${hasJD ? " for this specific JD" : ""}]",
          "[Second actionable piece of advice on how to improve the resume${hasJD ? " for this specific JD" : ""}]"
        ],
        "summary": "[A brief 2-3 sentence overview wrapping up your overall impression]",
        "matchedSkills": [
          "${hasJD ? "Core technical or soft skills found in the resume that cleanly match the requirements of the JD" : "Prominent technical and soft skills successfully extracted from the resume"}"
        ],
        "missingSkills": [
          "${hasJD ? "Critical skills explicitly requested in the JD that are nowhere to be found in the resume text" : "Expected industry-standard skills for their career level or path that are absent from the resume"}"
        ]
      }`;
  return systemPrompt;
};
app.post("/review", async (req, res) => {
  try {
    const { text, jobDescription } = req.body;
    const sanitizedResume = cleanText(text);
    const hasJD = jobDescription && jobDescription.trim().length > 0;
    const sanitizedJD = hasJD ? cleanText(jobDescription) : "";

    // Guard clause just in case frontend validation is bypassed
    if (!text) {
      return res.status(400).json({ error: "Resume text is required." });
    }

    // 3. Fix: Dynamic User Content
    let userContent = `RESUME TEXT:\n${sanitizedResume}`;
    if (hasJD) {
      userContent += `\n\n-----\n\nJOB DESCRIPTION:\n${sanitizedJD}`;
    }
    const systemPrompt = generatePrompt(text, jobDescription);
    const response = await hf.chatCompletion({
      model: "meta-llama/Meta-Llama-3-8B-Instruct",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userContent,
        },
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    const rawText = response.choices[0].message.content.trim();

    const structuredData = JSON.parse(rawText);
    console.log(structuredData);
    res.json(structuredData);
  } catch (error) {
    console.log(
      "Review process failed. Raw text output was:" || "No response received",
    );
    console.error(error);

    //  fallback JSON directly to the user
    const fallbackData = {
      score: 0,
      strengths: ["Unable to analyze content safely."],
      weaknesses: [
        "The text provided triggered content safety guidelines or failed to parse.",
      ],
      recommendations: [
        "Please ensure your resume or job description does not contain profane, explicit, or inappropriate language.",
      ],
      summary:
        "Review blocked due to an explicit content flag or an unexpected formatting error. Please update your text and try again.",
    };

    return res.json(fallbackData);
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
