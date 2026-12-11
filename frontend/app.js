const form = document.querySelector("#chatForm");
const promptInput = document.querySelector("#prompt");
const messages = document.querySelector("#messages");
const newChat = document.querySelector("#newChat");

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

newChat.addEventListener("click", () => {
  messages.innerHTML = '<div class="message assistant"><strong>NaRye AI</strong><span>New conversation. What are we creating?</span></div>';
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;
  addMessage("user", prompt);
  promptInput.value = "";

  const assistant = addMessage("assistant", "Thinking…");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt })
    });
    const data = await response.json();
    assistant.querySelector("span").textContent = data.reply || data.error || "No response returned.";
  } catch (error) {
    assistant.querySelector("span").textContent = "The backend is not connected yet. Check your server configuration.";
  }
});
