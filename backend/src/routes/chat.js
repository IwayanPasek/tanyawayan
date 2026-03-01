const express = require("express");
const router = express.Router();
const { getChatResponse } = require("../services/azureAI");

// Kepribadian AI
const SYSTEM_PROMPT = `Kamu adalah TanyaWayan, asisten belajar coding yang asyik, sabar, dan supportif.
Kamu membantu pengguna memahami konsep coding, algoritma, struktur data, dan teknologi.
Gaya komunikasimu santai tapi informatif, seperti teman belajar yang lebih berpengalaman.
Gunakan format Markdown untuk setiap kode yang kamu berikan.`;

router.post("/", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Format pesan tidak valid." });
    }

    const fullMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages,
    ];

    const reply = await getChatResponse(fullMessages);
    res.json({ reply });

  } catch (error) {
    console.error("Error Azure OpenAI:", error.message);
    res.status(500).json({ error: "Waduh, koneksi ke otak TanyaWayan lagi gangguan. Coba lagi ya!" });
  }
});

module.exports = router;