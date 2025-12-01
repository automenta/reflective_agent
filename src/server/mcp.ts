import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { RCA } from "../core/Agent.js";
import dotenv from "dotenv";

dotenv.config();

// The MCP SDK in this environment is the low-level SDK, not the high-level 'McpServer'.
// We must implement the tool handling manually using the low-level 'Server' class.
const server = new Server(
  {
    name: "RCA-Ultimate",
    version: "3.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const agent = new RCA();

// List Tools Handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "reason",
        description: "Reason about a query using the Recursive Cognitive Architecture",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string" },
          },
          required: ["query"],
        },
      },
    ],
  };
});

// Call Tool Handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "reason") {
    const query = String(request.params.arguments?.query);
    const answer = await agent.think(query);
    return {
      content: [
        {
          type: "text",
          text: answer,
        },
      ],
    };
  }
  throw new Error("Tool not found");
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main();
