const form = document.querySelector("#chatForm");
const promptInput = document.querySelector("#prompt");
const messages = document.querySelector("#messages");
const newChat = document.querySelector("#newChat");
const matureMode = document.querySelector("#matureMode");
const status = document.querySelector("#status");
const voiceInput = document.querySelector("#voiceInput");
const voiceOutput = document.querySelector("#voiceOutput");
const voiceStatus = document.querySelector("#voiceStatus");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let listening = false;
let continuousVoice = false;
let voiceTurnInProgress = false;

const historyDrawer = document.querySelector("#historyDrawer");
const historyList = document.querySelector("#historyList");
const openHistory = document.querySelector("#openHistory");
const closeHistory = document.querySelector("#closeHistory");
const minimizeChat = document.querySelector("#minimizeChat");
const miniBar = document.querySelector("#miniBar");
const expandChat = document.querySelector("#expandChat");
const stopMiniVoice = document.querySelector("#stopMiniVoice");
const miniVoiceState = document.querySelector("#miniVoiceState");

let conversationLog = JSON.parse(localStorage.getItem("naryeConversation") || "[]");

function saveConversation(role, text) {
  conversationLog.push({ role, text, time: Date.now() });
  localStorage.setItem("naryeConversation", JSON.stringify(conversationLog.slice(-200)));
}

function renderHistory() {
  historyList.innerHTML = "";
  if (!conversationLog.length) {
    historyList.innerHTML = '<div class="history-empty">No saved messages yet.</div>';
    return;
  }
  conversationLog.forEach(item => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "history-item";
    row.innerHTML = "<strong></strong><span></span>";
    row.querySelector("strong").textContent = item.role === "user" ? "You" : "NaRye AI";
    row.querySelector("span").textContent = item.text;
    row.addEventListener("click", () => {
      historyDrawer.classList.remove("open");
      historyDrawer.setAttribute("aria-hidden", "true");
    });
    historyList.appendChild(row);
  });
}

function toggleHistory(open) {
  historyDrawer.classList.toggle("open", open);
  historyDrawer.setAttribute("aria-hidden", String(!open));
  if (open) renderHistory();
}

function toggleMiniMode(minimized) {
  document.body.classList.toggle("chat-minimized", minimized);
  miniBar.classList.toggle("hidden", !minimized);
  if (minimized) {
    miniVoiceState.textContent = continuousVoice ? "NaRye voice active" : "NaRye minimized";
  }
}

openHistory.addEventListener("click", () => toggleHistory(true));
closeHistory.addEventListener("click", () => toggleHistory(false));
minimizeChat.addEventListener("click", () => toggleMiniMode(true));
expandChat.addEventListener("click", () => toggleMiniMode(false));
stopMiniVoice.addEventListener("click", () => {
  continuousVoice = false;
  stopListening();
  speechSynthesis.cancel();
  voiceInput.classList.remove("active");
  voiceInput.textContent = "🎙️";
  voiceStatus.textContent = "Voice ready";
  toggleMiniMode(false);
});
renderHistory();


function addMessage(role, text, persist = true) {
  const el = document.createElement("div");
  el.className = `message ${role}`;
  const label = role === "user" ? "You" : "NaRye AI";
  el.innerHTML = `<strong>${label}</strong><span></span>`;
  el.querySelector("span").textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  if (persist) saveConversation(role, text);
  return el;
}

function resetChat() {
  speechSynthesis.cancel();
  messages.innerHTML = '<div class="message assistant"><strong>NaRye AI</strong><span>New conversation. What are we creating?</span></div>';
  status.textContent = "Ready";
  voiceStatus.textContent = "Voice ready";
}

function speak(text) {
  if (!voiceOutput.checked || !("speechSynthesis" in window) || !text.trim()) return Promise.resolve();
  return new Promise(resolve => {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => voiceStatus.textContent = "NaRye is speaking…";
    utterance.onend = () => {
      voiceStatus.textContent = continuousVoice ? "Listening for you…" : "Voice ready";
      resolve();
    };
    utterance.onerror = () => resolve();
    speechSynthesis.speak(utterance);
  });
}

function startListening() {
  if (!recognition || listening || voiceTurnInProgress) return;
  speechSynthesis.cancel();
  try { recognition.start(); } catch {}
}

function stopListening() {
  if (recognition && listening) recognition.stop();
}

async function sendPrompt(prompt) {
  if (!prompt || voiceTurnInProgress) return;
  voiceTurnInProgress = true;
  addMessage("user", prompt);
  promptInput.value = "";
  const assistant = addMessage("assistant", "Thinking…");
  status.textContent = matureMode.checked ? "18+ creative mode" : "Thinking…";
  voiceStatus.textContent = continuousVoice ? "NaRye is thinking…" : "Processing…";
  let started = false;
  let fullResponse = "";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt, matureMode: matureMode.checked })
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
          fullResponse += data.text;
          assistant.querySelector("span").textContent += data.text;
          messages.scrollTop = messages.scrollHeight;
        }
        if (data.type === "error") throw new Error(data.error);
      }
    }

    status.textContent = matureMode.checked ? "18+ creative mode" : "Ready";
    saveConversation("assistant", fullResponse);
    if (continuousVoice) {
      await speak(fullResponse);
      startListening();
    } else {
      await speak(fullResponse);
      if (!voiceOutput.checked) voiceStatus.textContent = "Voice ready";
    }
  } catch (error) {
    assistant.querySelector("span").textContent = "Error: " + error.message;
    status.textContent = "Error";
    voiceStatus.textContent = "Voice ready";
  } finally {
    voiceTurnInProgress = false;
  }
}

newChat.addEventListener("click", resetChat);

matureMode.addEventListener("change", () => {
  status.textContent = matureMode.checked ? "18+ creative mode" : "Ready";
});

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = navigator.language || "en-US";

  recognition.onstart = () => {
    listening = true;
    voiceInput.textContent = "⏹";
    voiceStatus.textContent = "Listening…";
  };

  recognition.onresult = (event) => {
    let finalTranscript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) finalTranscript += result[0].transcript;
      else promptInput.value = result[0].transcript;
    }
    if (finalTranscript.trim()) {
      promptInput.value = "";
      sendPrompt(finalTranscript.trim());
      stopListening();
    }
  };

  recognition.onerror = (event) => {
    listening = false;
    voiceInput.textContent = "🎙️";
    voiceStatus.textContent = `Voice input error: ${event.error}`;
  };

  recognition.onend = () => {
    listening = false;
    voiceInput.textContent = "🎙️";
    if (continuousVoice && !voiceTurnInProgress && !voiceStatus.textContent.startsWith("Voice input error")) {
      voiceStatus.textContent = "Listening for you…";
    } else if (!voiceStatus.textContent.startsWith("Voice input error")) {
      voiceStatus.textContent = "Voice ready";
    }
  };

  voiceInput.addEventListener("click", () => {
    continuousVoice = !continuousVoice;
    if (continuousVoice) {
      voiceInput.classList.add("active");
      voiceInput.textContent = "⏹";
      voiceStatus.textContent = "Listening for you…";
      startListening();
    } else {
      voiceInput.classList.remove("active");
      stopListening();
      speechSynthesis.cancel();
      voiceInput.textContent = "🎙️";
      voiceStatus.textContent = "Voice ready";
    }
  });
} else {
  voiceInput.disabled = true;
  voiceInput.title = "Voice input is not supported by this browser.";
  voiceStatus.textContent = "Voice input is not supported by this browser";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;
  continuousVoice = false;
  voiceInput.classList.remove("active");
  stopListening();
  await sendPrompt(prompt);
});
