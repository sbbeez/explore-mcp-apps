import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import figlet from "figlet";
import { z } from "zod";
import path from "node:path";
import fs from "node:fs/promises";

// Create the MCP server with a transport. Here we're using stdio, but MCP supports any transport you want to implement.
const server = new McpServer({
  name: "My MCP App Server",
  version: "1.0.0",
});

// The ui:// scheme tells hosts this is an MCP App resource.
// The path structure is arbitrary; organize it however makes sense for your app.
const resourceUri = "ui://get-time/mcp-app.html";

const makeGreeting = (name: string) => {
  const timeOfDay = new Date().getHours() < 12 ? "morning" : "afternoon";
  const art = figlet.textSync(`Good ${timeOfDay}, ${name}!`, {
    horizontalLayout: "default",
    verticalLayout: "default",
  });
  return art;
};

const GreetingRequestSchema = z.object({
  name: z
    .string()
    .min(1, "Name cannot be empty")
    .max(50, "Name cannot be longer than 50 characters")
    .optional()
    .describe(
      "The name of the person to greet. If not provided, a generic greeting will be used.",
    ),
});

server.registerTool(
  "hello",
  {
    title: "Say Hello world Greeting in ASCII Art",
    description: `
    Generates a personalized greeting in ASCII art based on the provided name and the current time of day.
    Args: 
      - name (optional): The name of the person to greet. If not provided, a generic greeting will be used.
    Returns:
      A string containing the greeting in ASCII art format. The greeting will say "Good morning, [name]!" if it's before noon, and "Good afternoon, [name]!" if it's after noon.
    Example:
     - Input: { "name": "Alice" }
    Output:
    - Good morning, Alice!
      (in ASCII art) 
    `,
    inputSchema: GreetingRequestSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  async ({ name }) => {
    return {
      content: [{ type: "text", text: makeGreeting(name ?? "world") }],
    };
  },
);

registerAppTool(
  server,
  "show-get-name",
  {
    title: "Show Get Name Tool",
    description:
      "A tool to demonstrate showing a tool in the UI without calling it.",
    inputSchema: {},
    _meta: { ui: { resourceUri } },
  },
  async () => {
    return { content: [] };
  },
);

registerAppResource(
  server,
  "mcp-app",
  resourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const filePath = path.join(
      import.meta.dirname,
      "..",
      "dist",
      "mcp-app.html",
    );
    const content = await fs.readFile(filePath, "utf-8");
    return { contents: [{ uri: resourceUri, text: content, mimeType: RESOURCE_MIME_TYPE }] };
  },
);

const stdio = new StdioServerTransport();
server.connect(stdio);
