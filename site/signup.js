// Email sign-up on the plugin pages: accessible inline errors on top of a plain form.
// A live form posts to Epsilon Records, which emails the confirmation link, ignores addresses that
// are already on the list and redirects to its check-your-inbox page. A form marked data-stub sends
// nothing: it only shows what each answer looks like (fail@example.com shows the failure).
(() => {
  "use strict";
  const form = document.getElementById("signup-form");
  const input = document.getElementById("signup-email");
  const error = document.getElementById("signup-error");
  const status = document.getElementById("signup-status");
  if (!(form instanceof HTMLFormElement) || !(input instanceof HTMLInputElement)) return;
  if (!error || !status) return;
  const message = (key) => form.querySelector(`[data-msg="${key}"]`)?.textContent ?? "";
  const show = (key) => {
    error.textContent = key ? message(key) : "";
    error.hidden = !key;
    if (key) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  };
  let sent = false;
  // The page shows its own messages, in the page's language, instead of the browser's bubbles.
  form.noValidate = true;
  input.addEventListener("input", () => {
    show("");
    status.textContent = "";
  });
  // Coming back with the browser's Back button must allow another try.
  window.addEventListener("pageshow", () => {
    sent = false;
  });
  form.addEventListener("submit", (event) => {
    const stub = form.hasAttribute("data-stub");
    if (stub) event.preventDefault();
    status.textContent = "";
    input.value = input.value.trim();
    // The server wants a full domain, which the browser's own check does not.
    const valid = input.validity.valid && /@[^@\s]+\.[a-z]{2,63}$/i.test(input.value);
    const problem = !input.value ? "empty" : valid ? "" : "invalid";
    show(problem);
    if (problem) {
      event.preventDefault();
      input.focus();
      return;
    }
    if (!stub) {
      // A double click must not post twice.
      if (sent) event.preventDefault();
      sent = true;
      return;
    }
    if (input.value.toLowerCase() === "fail@example.com") {
      show("failed");
      input.focus();
    } else status.textContent = message("done");
  });
})();
