const express = require('express');
const multer = require('multer');
const fs = require('fs');

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({});

const app = express();
const port = 3000;

const upload = multer({ dest: 'uploads/' }); // dosyalar uploads/ klasörüne kaydedilir

app.use(express.json());

app.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Dosya seçilmedi!' });

    console.log("File received:", req.file.originalname);

    try {
        const fileBuffer = fs.readFileSync(req.file.path);
        const fileBase64 = fileBuffer.toString('base64');

        const contents = [
            { text: "Summarize this document" },
            {
                inlineData: {
                    mimeType: req.file.mimetype, // 'application/pdf', 'image/png' vb.
                    data: fileBase64
                }
            }
        ]

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents
        });

        const responseText = response.response.text(); // Correct way to get text
        console.log("AI Response generated:", responseText);
        res.json({ aiResponse: responseText });

    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ error: "AI servisiyle iletişimde hata oluştu.", details: error.message });
    } finally {
        // Clean up uploaded file
        try {
            fs.unlinkSync(req.file.path);
        } catch (e) {
            console.error("Error deleting file:", e);
        }
    }
})


app.listen(port, () => console.log(`Sunucu http://localhost:${port} üzerinde`));