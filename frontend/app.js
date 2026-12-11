const form = document.querySelector("#chatForm");
const promptInput = document.querySelector("#prompt");
const messages = document.querySelector("#messages");
const newChat = document.querySelector("#newChat");
const matureMode = document.querySelector("#matureMode");
const status = document.querySelector("#status");

function addMessage(role, text) {
  const el = document.createElement("div");
  el.className = `message ${role}`;
  const label = role === "user" ? "You" : "NaRye AI";
  el.innerHTML = `<strong>${label}</strong><span></span>`;
  el.querySelector("span").textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

function resetChat() {
  messages.innerHTML = '<div class="message assistant"><strong>NaRye AI</strong><span>New conversation. What are we creating?</span></div>';
  status.textContent = "Ready";
}

newChat.addEventListener("click", resetChat);

matureMode.addEventListener("change", () => {
  status.textContent = matureMode.checked ? "18+ creative mode" : "Ready";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;

  addMessage("user", prompt);
  promptInput.value = "";
  const assistant = addMessage("assistant", "Thinking…");
  status.textContent = matureMode.checked ? "18+ creative mode" : "Thinking…";
  let started = false;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: prompt,
        matureMode: matureMode.checked
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Request failed.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const event of events) {
        const line = event.split("\n").find(x => x.startsWith("data:"));
        if (!line) continue;

        const data = JSON.parse(line.replace(/^data:\s*/, ""));
        if (data.type === "delta") {
          if (!started) {
            assistant.querySelector("span").textContent = "";
            started = true;
          }
          assistant.querySelector("span").textContent += data.text;
          messages.scrollTop = messages.scrollHeight;
        }
        if (data.type === "error") throw new Error(data.error);
      }
    }

    status.textContent = matureMode.checked ? "18+ creative mode" : "Ready";
  } catch (error) {
    assistant.querySelector("span").textContent = "Error: " + error.message;
    status.textContent = "Error";
  }
});
