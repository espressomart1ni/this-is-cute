const year = document.querySelector("#year");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const messageEndpoint = "https://formspree.io/f/xqpqodpj";
const messageDialog = document.querySelector("#message-dialog");
const messageForm = document.querySelector("#message-form");
const messageStatus = document.querySelector("#message-status");
const customMessage = document.querySelector("#custom-message");

document.querySelector(".message-open")?.addEventListener("click", () => {
  messageForm?.reset();
  if (messageStatus) {
    messageStatus.textContent = "";
  }
  messageDialog?.showModal();
  requestAnimationFrame(() => customMessage?.focus());
});

document.querySelector(".message-close")?.addEventListener("click", () => {
  messageDialog?.close();
});

messageDialog?.addEventListener("click", (event) => {
  if (event.target === messageDialog) {
    messageDialog.close();
  }
});

messageForm?.querySelectorAll(".message-suggestion").forEach((suggestion) => {
  suggestion.addEventListener("click", () => {
    customMessage.value = suggestion.dataset.message ?? "";
    customMessage.focus();
    customMessage.setSelectionRange(customMessage.value.length, customMessage.value.length);
  });
});

function showSentBalloon(message) {
  const balloon = document.createElement("div");
  balloon.className = "sent-balloon";
  balloon.setAttribute("aria-hidden", "true");
  balloon.textContent = message;
  messageDialog.append(balloon);
  window.setTimeout(() => balloon.remove(), 3400);
}

messageForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!messageStatus) {
    return;
  }

  if (!messageEndpoint) {
    messageStatus.textContent =
      "Message sending isn’t connected yet. Add your Formspree endpoint in script.js to enable it.";
    return;
  }

  const message = customMessage.value.trim();
  const formData = new FormData(messageForm);
  formData.set("message", message);
  const submitButton = messageForm.querySelector('button[type="submit"]');

  if (submitButton) {
    submitButton.disabled = true;
  }
  messageStatus.textContent = "Sending your note…";

  try {
    const response = await fetch(messageEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Message service returned ${response.status}.`);
    }

    messageStatus.textContent = "Thanks! Your note has been sent.";
    showSentBalloon(message);
    messageForm.reset();
    customMessage.focus();
  } catch {
    messageStatus.textContent = "Couldn’t send your note. Please check your connection and try again.";
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
