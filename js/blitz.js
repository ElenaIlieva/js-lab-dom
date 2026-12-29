// Блиц-режим: обратно броене от 30 до 0 секунди
window.JSLabBlitz = {
  timerId: null,
  remaining: 30,

  start(editor, banner, timerEl, onExpire) {
    this.stop(editor, banner);
    this.remaining = 30;
    timerEl.textContent = String(this.remaining);
    banner.classList.remove("hidden");
    editor.disabled = false;

    this.timerId = setInterval(() => {
      this.remaining -= 1;
      timerEl.textContent = String(this.remaining);
      if (this.remaining <= 0) {
        clearInterval(this.timerId);
        this.timerId = null;
        editor.disabled = true;
        if (typeof onExpire === "function") onExpire();
      }
    }, 1000);
  },

  stop(editor, banner) {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    banner.classList.add("hidden");
    editor.disabled = false;
  }
};
