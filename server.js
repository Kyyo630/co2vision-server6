import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// HuggingFace API のエンドポイント（好きなモデルに変更できる）
const HF_MODEL = "mistralai/Mixtral-8x7B-Instruct-v0.1"; 

app.post("/api/comment", async (req, res) => {
  const userMessage = req.body.text;

  try {
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${HF_MODEL}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
        },
        body: JSON.stringify({
          inputs: userMessage,
          parameters: {
            temperature: 0.8, // 🔥 毎回違う回答にしたいときはココを大きくする
            max_new_tokens: 150,
          },
        }),
      }
    );

    const data = await response.json();

    const text =
      data && Array.isArray(data) && data[0]?.generated_text
        ? data[0].generated_text
        : "（返信を生成できませんでした）";

    res.json({ reply: text });
  } catch (error) {
    res.status(500).json({ error: "Server Error", detail: error.message });
  }
});

app.get("/", (req, res) => res.send("HuggingFace Server OK!"));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
