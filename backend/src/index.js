require("dotenv").config();
const express = require("express");
const cors = require("cors");
const chatRoute = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.use("/api/chat", chatRoute);

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "TanyaWayan Backend is running! 🤖" });
});

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});