const messageEndpoint = "https://formspree.io/f/xqpqodpj";
const messageArea = document.querySelector(".heart-note");
const messageTrigger = document.querySelector(".heart-trigger");
const messageOptions = document.querySelector("#message-options");
const customMessage = document.querySelector("#custom-message");
const messageStatus = document.querySelector("#message-status");
let menuCloseTimer;

function setMenuOpen(isOpen) {
  if (!messageOptions || !messageTrigger) {
    return;
  }

  if (isOpen) {
    window.clearTimeout(menuCloseTimer);
    messageOptions.hidden = false;
    messageOptions.classList.remove("is-closing");
    messageTrigger.setAttribute("aria-expanded", "true");
    messageTrigger.setAttribute("aria-label", "Send a heart without a message");
    messageStatus?.classList.add("visually-hidden");
    return;
  }

  if (messageOptions.hidden || messageOptions.classList.contains("is-closing")) {
    return;
  }

  messageOptions.classList.add("is-closing");
  messageTrigger.setAttribute("aria-expanded", "false");
  messageTrigger.setAttribute("aria-label", "Open message options");
  menuCloseTimer = window.setTimeout(() => {
    messageOptions.hidden = true;
    messageOptions.classList.remove("is-closing");
    menuCloseTimer = undefined;
  }, 220);
}

messageTrigger?.addEventListener("click", () => {
  if (messageStatus) {
    messageStatus.textContent = "";
  }

  if (messageTrigger.getAttribute("aria-expanded") === "true") {
    void sendMessage("♥");
    return;
  }

  setMenuOpen(true);
});

document.addEventListener("pointerdown", (event) => {
  if (messageOptions && !messageOptions.hidden && !messageArea?.contains(event.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && messageOptions && !messageOptions.hidden) {
    setMenuOpen(false);
    messageTrigger?.focus();
  }
});

function showSentBalloon() {
  const balloon = document.createElement("div");
  const triggerBounds = messageTrigger?.getBoundingClientRect();
  balloon.className = "sent-balloon";
  balloon.setAttribute("role", "status");
  balloon.setAttribute("aria-label", "Your heart is on its way");
  if (triggerBounds) {
    balloon.style.setProperty("--balloon-x", `${triggerBounds.left + triggerBounds.width / 2}px`);
    balloon.style.setProperty("--balloon-y", `${triggerBounds.top + triggerBounds.height / 2}px`);
  }
  balloon.innerHTML =
    '<svg class="sent-balloon-heart" viewBox="0 0 100 110" aria-hidden="true"><path d="M50 83C43 76 12 57 12 34 12 17 33 8 50 27 67 8 88 17 88 34c0 23-31 42-38 49Z"/><path d="M50 84c-8 9 9 12 0 24"/></svg>';
  document.body.append(balloon);
  window.setTimeout(() => balloon.remove(), 3600);
}

async function sendMessage(message) {
  if (!messageStatus || !messageOptions) {
    return;
  }

  const sendButtons = messageOptions.querySelectorAll("button");
  sendButtons.forEach((button) => {
    button.disabled = true;
  });
  if (messageTrigger) {
    messageTrigger.disabled = true;
  }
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

    showSentBalloon();
    messageOptions.reset();
    messageStatus.textContent = "Your note is on its way.";
    messageStatus.classList.add("visually-hidden");
    setMenuOpen(false);
  } catch {
    messageStatus.textContent = "Couldn’t send your note. Please check your connection and try again.";
    messageStatus.classList.remove("visually-hidden");
  } finally {
    sendButtons.forEach((button) => {
      button.disabled = false;
    });
    if (messageTrigger) {
      messageTrigger.disabled = false;
    }
  }
}

messageOptions?.querySelectorAll(".message-suggestion").forEach((suggestion) => {
  suggestion.addEventListener("click", () => {
    const message = suggestion.dataset.message;
    if (message) {
      void sendMessage(`${message} ♥`);
    }
  });
});

messageOptions?.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = customMessage?.value.trim() ?? "";

  if (!message) {
    if (messageStatus) {
      messageStatus.textContent = "Write a little note first, or send just a heart.";
      messageStatus.classList.remove("visually-hidden");
    }
    customMessage?.focus();
    return;
  }

  void sendMessage(`${message} ♥`);
});
