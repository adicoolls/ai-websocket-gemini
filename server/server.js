const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

require("dotenv").config({
  path: require("path").resolve(__dirname, "..", ".env"),
});

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});


// Serve frontend files
app.use(express.static(path.join(__dirname, "..", "client")));

const server = http.createServer(app);

// WebSocket server
const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  console.log("Client connected");

  // Optional welcome message
  ws.send("Hello from server 👋");

 ws.on("message", async (message) => {
  const userText = message.toString();
  console.log("User said:", userText);

  const word = userText.split(" ")[0];

  const prompt = `
Ask ONE follow-up question.
You MUST include the word "${word}" exactly.
User said: "${userText}"
`;

  try {
    const result = await model.generateContent(prompt);
    const aiReply = result.response.text();

    ws.send(aiReply);
  } catch (error) {
    console.error("Gemini Error:", error);
    ws.send("AI error occurred");
  }
});


  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Free the port or change PORT.`);
    process.exit(1);
  } else {
    console.error("Server error:", err);
  }
});
