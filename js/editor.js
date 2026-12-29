// Редактор с номера на редове и поддръжка на Tab
window.JSLabEditor = {
  init(textarea, lineNumbersEl, onChange) {
    const updateLines = () => {
      const count = textarea.value.split("\n").length;
      lineNumbersEl.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
    };

    textarea.addEventListener("input", () => {
      updateLines();
      if (typeof onChange === "function") onChange(textarea.value);
    });

    textarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = textarea.scrollTop;
    });

    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.substring(0, start) + "  " + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        updateLines();
        if (typeof onChange === "function") onChange(textarea.value);
      }
    });

    return { updateLines };
  }
};
