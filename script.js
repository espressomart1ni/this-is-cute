const year = document.querySelector("#year");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const messageEndpoint = "https://formspree.io/f/xqpqodpj";
const messageArea = document.querySelector(".heart-note");
const messageTrigger = document.querySelector(".heart-trigger");
const messagePanel = document.querySelector("#message-panel");
const customMessage = document.querySelector("#custom-message");
const messageStatus = document.querySelector("#message-status");
const messageForm = document.querySelector("#message-panel");

function setMessagePanelOpen(isOpen) {
  if (!messagePanel || !messageTrigger) {
    return;
  }

  messagePanel.hidden = !isOpen;
  messageTrigger.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    requestAnimationFrame(() => customMessage?.focus());
  }
}

messageTrigger?.addEventListener("click", () => {
  const isOpen = messageTrigger.getAttribute("aria-expanded") !== "true";
  if (messageStatus) {
    messageStatus.textContent = "";
  }
  setMessagePanelOpen(isOpen);
});

document.addEventListener("pointerdown", (event) => {
  if (messagePanel && !messagePanel.hidden && !messageArea?.contains(event.target)) {
    setMessagePanelOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && messagePanel && !messagePanel.hidden) {
    setMessagePanelOpen(false);
    messageTrigger?.focus();
  }
});

messagePanel?.querySelectorAll(".message-suggestion").forEach((suggestion) => {
  suggestion.addEventListener("click", () => {
    if (!customMessage) {
      return;
    }

    customMessage.value = suggestion.dataset.message ?? "";
    customMessage.focus();
    customMessage.setSelectionRange(customMessage.value.length, customMessage.value.length);
  });
});

function showSentBalloon(message) {
  const balloon = document.createElement("div");
  balloon.className = "sent-balloon";
  balloon.setAttribute("role", "status");
  balloon.setAttribute("aria-live", "polite");
  balloon.setAttribute("aria-label", message === "♥" ? "A heart has been sent" : `A note has been sent: ${message}`);
  balloon.innerHTML =
    '<svg class="sent-balloon-heart" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 83C43 76 12 57 12 34 12 17 33 8 50 27 67 8 88 17 88 34c0 23-31 42-38 49Z"/><path d="M50 84c-8 9 9 12 0 24"/></svg>';

  if (message !== "♥") {
    const label = document.createElement("span");
    label.className = "sent-message-label";
    label.textContent = message;
    balloon.append(label);
  }

  document.body.append(balloon);
  window.setTimeout(() => balloon.remove(), 3600);
}

async function sendMessage(message) {
  if (!messageStatus || !messageForm) {
    return;
  }

  const sendButtons = messageForm.querySelectorAll('button[type="submit"], .message-heart-only');
  sendButtons.forEach((button) => {
    button.disabled = true;
  });
  messageStatus.textContent = "Sending your note…";

  try {
    const response = await fetch(messageEndpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({ message }),
    });

    if (!response.ok) {
      throw new Error(`Message service returned ${response.status}.`);
    }

    showSentBalloon(message);
    messageForm.reset();
    messageStatus.textContent = "Your note is on its way.";
    setMessagePanelOpen(false);
  } catch {
    messageStatus.textContent = "Couldn’t send your note. Please check your connection and try again.";
  } finally {
    sendButtons.forEach((button) => {
      button.disabled = false;
    });
  }
}

messageForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = customMessage?.value.trim() ?? "";

  if (!message) {
    if (messageStatus) {
      messageStatus.textContent = "Choose a hello, write a note, or tap the heart.";
    }
    return;
  }

  void sendMessage(message);
});

messageForm?.querySelector(".message-heart-only")?.addEventListener("click", () => {
  void sendMessage("♥");
});
