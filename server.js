import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { getFallbackStatements } from "./data/fallback.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 3000;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Cliente Anthropic — resolve a credencial de ANTHROPIC_API_KEY (ou perfil `ant auth login`).
const hasKey = Boolean(process.env.ANTHROPIC_API_KEY);
const client = new Anthropic();

const STATEMENT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    statements: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          text: { type: "string" },
          isTrue: { type: "boolean" },
          explanation: { type: "string" },
        },
        required: ["text", "isTrue", "explanation"],
      },
    },
  },
  required: ["statements"],
};

function buildPrompt(theme, count, avoid) {
  const avoidBlock =
    avoid && avoid.length
      ? `\n\nNÃO repita nem reformule nenhuma destas afirmações já usadas:\n- ${avoid
          .slice(-40)
          .join("\n- ")}`
      : "";

  return `Você é o mestre de um jogo de "Verdade ou Mentira" em português do Brasil.

Gere exatamente ${count} afirmações sobre o tema: "${theme}".

Regras:
- Cada afirmação é uma frase curta, autossuficiente e clara, que o jogador deve classificar como VERDADE ou MENTIRA.
- Aproximadamente metade deve ser factualmente verdadeira (isTrue = true) e metade falsa (isTrue = false), embaralhadas.
- As falsas devem ser plausíveis, não absurdas — erros sutis (data, número, autoria, lugar) funcionam melhor.
- "explanation" é uma frase curta explicando por que a afirmação é verdadeira ou falsa (com o fato correto, quando for mentira).
- Precisão factual é essencial: só marque isTrue = true se tiver certeza de que é verdade.
- Varie a dificuldade: algumas fáceis, algumas difíceis.
- Escreva tudo em português do Brasil.${avoidBlock}`;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL, hasKey });
});

app.post("/api/statements", async (req, res) => {
  const theme = (req.body?.theme || "").toString().trim();
  const count = Math.min(Math.max(parseInt(req.body?.count, 10) || 8, 1), 12);
  const avoid = Array.isArray(req.body?.avoid) ? req.body.avoid : [];

  if (!theme) {
    return res.status(400).json({ error: "Tema é obrigatório." });
  }

  // Sem chave: roda em modo demonstração com o banco interno.
  if (!hasKey) {
    return res.json({
      statements: getFallbackStatements(theme, count, avoid),
      source: "demo",
    });
  }

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      thinking: { type: "disabled" },
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: STATEMENT_SCHEMA },
      },
      messages: [{ role: "user", content: buildPrompt(theme, count, avoid) }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock) throw new Error("Resposta sem conteúdo de texto.");

    const data = JSON.parse(textBlock.text);
    const statements = (data.statements || [])
      .filter((s) => s && typeof s.text === "string" && typeof s.isTrue === "boolean")
      .map((s) => ({
        text: s.text.trim(),
        isTrue: s.isTrue,
        explanation: (s.explanation || "").trim(),
      }));

    if (!statements.length) throw new Error("Nenhuma afirmação retornada.");
    res.json({ statements, source: "ai" });
  } catch (err) {
    console.error("Erro ao gerar afirmações (usando modo demonstração):", err?.message || err);
    // Fallback: mantém o jogo rodando mesmo se a API falhar.
    res.json({
      statements: getFallbackStatements(theme, count, avoid),
      source: "demo",
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n  🎭  Verdade ou Mentira rodando em  http://localhost:${PORT}`);
  console.log(`  🤖  Modelo: ${MODEL}`);
  if (!hasKey) {
    console.log(
      "\n  ⚠️   ANTHROPIC_API_KEY não encontrada. Defina-a antes de jogar:\n" +
        "       export ANTHROPIC_API_KEY=sk-ant-...\n"
    );
  }
});
