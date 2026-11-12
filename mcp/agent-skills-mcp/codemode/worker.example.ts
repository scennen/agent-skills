/**
 * ПРИМЕР для Cloudflare Agents + Code Mode (TypeScript).
 * НЕ исполняется в этом репозитории: требует @cloudflare/codemode, @cloudflare/agents,
 * workerd и (в проде) Worker Loader API. Служит образцом связки, не кодом для копирования 1-в-1.
 */
import { Agent } from "agents";
import { codemode } from "@cloudflare/codemode/ai";
import { streamText } from "ai";

// MCP-клиент к agent-skills-mcp (stdio локально / streamable-HTTP в кластере):
declare const mcpTools: Record<string, unknown>; // ваш способ поднять клиент (см. README.md, вариант A)

export class SkillsAgent extends Agent {
  async onChat(messages: { role: "user" | "assistant"; content: string }[]) {
    const { system, tools } = codemode({
      system: "Ты — кодинг-агент коллекции agent-skills. Используй скиллы через execute: сначала search по каталогу, потом точечные вызовы.",
      tools: mcpTools as never,
    });
    const result = await streamText({
      model: this.env.AI_MODEL ?? ("@cf/meta/llama-4-scout-17b-16e-instruct" as never),
      system,
      tools,
      messages,
    });
    return result.toUIMessageStreamResponse();
  }
}
