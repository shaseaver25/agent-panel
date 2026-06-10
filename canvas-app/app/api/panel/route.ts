import { NextRequest } from "next/server";
import { buildPrompt, type PanelistConfig } from "@/lib/panel-prompts";

const OLLAMA_URL = "http://localhost:11434/api/generate";
const MODEL = "llama3.2:3b";

export async function POST(req: NextRequest) {
  const { question, panelists } = (await req.json()) as {
    question: string;
    panelists: PanelistConfig[];
  };

  if (!question || !panelists?.length) {
    return new Response(
      JSON.stringify({ type: "error", message: "Missing question or panelists" }) + "\n",
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();
  const conversationSoFar: Array<{ name: string; role: string; response: string }> = [];

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for (let i = 0; i < panelists.length; i++) {
          const panelist = panelists[i];

          controller.enqueue(
            encoder.encode(
              JSON.stringify({
                type: "panelist_start",
                panelistId: panelist.id,
                panelistIndex: i,
              }) + "\n"
            )
          );

          const prompt = buildPrompt(panelist, question, conversationSoFar, panelists);
          let fullResponse = "";

          const ollamaRes = await fetch(OLLAMA_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: MODEL,
              prompt,
              stream: true,
              options: { num_predict: 300, num_ctx: 4096 },
            }),
          });

          if (!ollamaRes.ok || !ollamaRes.body) {
            throw new Error(`Ollama error: ${ollamaRes.status}`);
          }

          const reader = ollamaRes.body.getReader();
          const decoder = new TextDecoder();
          let buf = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });

            const lines = buf.split("\n");
            buf = lines.pop()!;

            for (const line of lines) {
              if (!line.trim()) continue;
              try {
                const parsed = JSON.parse(line);
                if (parsed.response) {
                  fullResponse += parsed.response;
                  controller.enqueue(
                    encoder.encode(
                      JSON.stringify({
                        type: "token",
                        panelistId: panelist.id,
                        text: parsed.response,
                      }) + "\n"
                    )
                  );
                }
              } catch {
                // skip malformed
              }
            }
          }

          conversationSoFar.push({
            name: panelist.name,
            role: panelist.role,
            response: fullResponse,
          });

          controller.enqueue(
            encoder.encode(
              JSON.stringify({ type: "panelist_done", panelistId: panelist.id }) + "\n"
            )
          );
        }

        controller.enqueue(
          encoder.encode(JSON.stringify({ type: "all_done" }) + "\n")
        );
      } catch (error: unknown) {
        let message = error instanceof Error ? error.message : "Unknown error";
        if (message.includes("ECONNREFUSED")) {
          message = "Ollama is not running — start it with: ollama serve";
        } else if (message.length > 200) {
          message = message.slice(0, 200) + "...";
        }
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: "error", message }) + "\n")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
