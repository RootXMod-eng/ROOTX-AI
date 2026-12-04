// ROOTX AI - Frontend Controller

// Replace this with your actual Render URL after deployment.
const API_BASE_URL = "https://YOUR-RENDER-SERVICE.onrender.com";

const chatTab = document.getElementById("chatTab");
const imageTab = document.getElementById("imageTab");

const chatSection = document.getElementById("chatSection");
const imageSection = document.getElementById("imageSection");

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const messages = document.getElementById("messages");
const sendButton = document.getElementById("sendButton");
const chatStatus = document.getElementById("chatStatus");

const imagePrompt = document.getElementById("imagePrompt");
const generateImage = document.getElementById("generateImage");
const imageStatus = document.getElementById("imageStatus");
const generatedImage = document.getElementById("generatedImage");

let conversation = [];

// Switch between Chat and Image Generator
chatTab.addEventListener("click", () => {
  chatSection.classList.remove("hidden");
  imageSection.classList.add("hidden");

  chatTab.classList.add("active");
  imageTab.classList.remove("active");
});

imageTab.addEventListener("click", () => {
  imageSection.classList.remove("hidden");
  chatSection.classList.add("hidden");

  imageTab.classList.add("active");
  chatTab.classList.remove("active");
});

// Safely display messages
function addMessage(text, sender) {
  const message = document.createElement("div");

  message.className = `message ${sender}`;
  message.textContent = text;

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;

  return message;
}

// Send user message to the actual AI backend
chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const prompt = chatInput.value.trim();

  if (!prompt) return;

  addMessage(prompt, "user");

  conversation.push({
    role: "user",
    content: prompt
  });

  chatInput.value = "";
  sendButton.disabled = true;
  chatStatus.textContent = "ROOTX AI is thinking...";

  const replyElement = addMessage("...", "bot");

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversation
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed");
    }

    if (typeof data.reply !== "string") {
      throw new Error("Invalid AI response from server");
    }

    replyElement.textContent = data.reply;

    conversation.push({
      role: "assistant",
      content: data.reply
    });

    chatStatus.textContent = "";

  } catch (error) {
    replyElement.remove();

    conversation.pop();

    chatStatus.textContent = error.message;
  } finally {
    sendButton.disabled = false;
    chatInput.focus();
  }
});

// Request a real generated image from the backend
generateImage.addEventListener("click", async () => {
  const prompt = imagePrompt.value.trim();

  if (!prompt) {
    imageStatus.textContent = "Please enter an image prompt.";
    return;
  }

  generateImage.disabled = true;
  generatedImage.hidden = true;
  imageStatus.textContent = "Generating image...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Image generation failed");
    }

    const imageSource = data.image || data.imageUrl;

    if (typeof imageSource !== "string" || !imageSource) {
      throw new Error("No image received from AI server");
    }

    generatedImage.src = imageSource;
    generatedImage.hidden = false;

    imageStatus.textContent = "Image generated successfully.";

  } catch (error) {
    imageStatus.textContent = error.message;
  } finally {
    generateImage.disabled = false;
  }
});
