/**
 * EXAMPLE for Cloudflare Agents + Code Mode (TypeScript).
 * Not executed in this repository: requires @cloudflare/codemode, @cloudflare/agents,
 * workerd, and Worker Loader API. Serves as an integration reference.
 */
import { Agent } from "agents";
import { codemode } from "@cloudflare/codemode/ai";
import { streamText } from "ai";

// MCP client connected to agent-skills-mcp (local stdio or cluster streamable-HTTP):
declare const mcpTools: Record<string, unknown>;

export class SkillsAgent extends Agent {
  async onChat(messages: { role: "user" | "assistant"; content: string }[]) {
    const { system, tools } = codemode({
      system: "You are a coding agent for the agent-skills collection. Use skills via execute: search the catalog first, then make targeted calls.",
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
