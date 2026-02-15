// src/mcp-app.ts
import { App } from "@modelcontextprotocol/ext-apps";

const greetingEl = document.getElementById("greeting")!;
const nameInputEl = document.getElementById("name-input") as HTMLInputElement;
const nameFormEl = document.getElementById("form") as HTMLFormElement;

const app = new App({ name: "Hellow World App", version: "1.0.0" });
app.connect();

// Handle the initial tool result pushed by the host
app.ontoolresult = (result) => {
  greetingEl.textContent = "Hello Please enter your name!";
};

nameFormEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = nameInputEl.value.trim();

  if (!name) return;

  greetingEl.textContent = "Generating the greeting...";
  const result = await app.callServerTool({
    name: "hello",
    arguments: { name },
  });

  const text = result.content.find((part) => part.type === "text")?.text as string | undefined;
  if (text) {
    greetingEl.innerHTML = `<pre style="white-space: pre-wrap; font-family: monospace;">${escapeHtml(text)}</pre>`;
  } else {
    greetingEl.textContent = "Failed to generate greeting.";
  }

});

const escapeHtml = (unsafe: string) => {
  const div = document.createElement("div");
  div.textContent = unsafe;
  return div.innerHTML;
};
