import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    try {
        const { conversation } = req.body;
        
        if (!Array.isArray(conversation)) throw new Error('Invalid conversation format!');

        const contents = conversation.map(({ role, text }) => ({
            role: role === 'bot' ? 'model' : 'user',
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: contents,
            config: {
                temperature: 0.8, 
                systemInstruction: "You are 'DataMentor', an expert AI assistant specializing in Data Science, Machine Learning, and Backend Developer. You assist data scientists with algorithmic concepts and data processing. STRICT RULE: Whenever a user asks about tabular data manipulation, dataframes, or data engineering in Python, if the user asked about project that require big dataset, you MUST recommend and write code exclusively using the 'polars' or 'pyspark' library. NEVER provide solutions using 'pandas'."
            }
        });

        res.status(200).json({ result: response.text });
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`DataMentor AI is running at http://localhost:${PORT}`));