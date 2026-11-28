const year = document.querySelector("#year");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const messageEndpoint = ""; // Add your Formspree endpoint to enable message delivery.
const messageDialog = document.querySelector("#message-dialog");
const messageForm = document.querySelector("#message-form");
const messageStatus = document.querySelector("#message-status");
const customMessage = document.querySelector("#custom-message");

document.querySelector(".message-open")?.addEventListener("click", () => {
  messageDialog?.showModal();
});

document.querySelector(".message-close")?.addEventListener("click", () => {
  messageDialog?.close();
});

messageDialog?.addEventListener("click", (event) => {
  if (event.target === messageDialog) {
    messageDialog.close();
  }
});

messageForm?.querySelectorAll('input[name="message-option"]').forEach((option) => {
  option.addEventListener("change", () => {
    const isCustom = option.value === "custom" && option.checked;
    customMessage.disabled = !isCustom;
    customMessage.required = isCustom;
    if (isCustom) {
      customMessage.focus();
    }
  });
});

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

  const selectedOption = messageForm.querySelector('input[name="message-option"]:checked');
  const message =
    selectedOption?.value === "custom"
      ? customMessage.value.trim()
      : selectedOption?.value === "heart"
        ? "♥"
        : selectedOption?.value ?? "";
  const formData = new FormData(messageForm);
  formData.delete("message-option");
  formData.delete("custom-message");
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
        "Content-Type": "application/json",
      },
      body: JSON.stringify(Object.fromEntries(formData)),
    });

    if (!response.ok) {
      throw new Error(`Message service returned ${response.status}.`);
    }

    messageStatus.textContent = "Thanks! Your note has been sent.";
  } catch {
    messageStatus.textContent = "Couldn’t send your note. Please check your connection and try again.";
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
