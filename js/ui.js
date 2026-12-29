// Рендериране на секциите: теория, каталог и резултати
window.JSLabUI = {
  renderTheory(container, onOpenTopic) {
    container.innerHTML = "";
    window.JSLabData.topics.forEach(topic => {
      const card = document.createElement("article");
      card.className = "theory-card";
      card.innerHTML = `
        <h3>${this.escapeHtml(topic.title)}</h3>
        <ul>${topic.points.map(p => `<li>${this.escapeHtml(p)}</li>`).join("")}</ul>
        <pre><code>${this.escapeHtml(topic.code)}</code></pre>
        <div>
          <button class="btn small primary" data-topic="${topic.id}">Към задачите</button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", () => onOpenTopic(topic.id));
      container.appendChild(card);
    });
  },

  renderInlineTheory(panel, topicId) {
    const topic = window.JSLabData.topics.find(t => t.id === topicId);
    if (!topic) {
      panel.innerHTML = "<p class='muted'>Няма налична теория за тази тема.</p>";
      return;
    }
    panel.innerHTML = `
      <h4 style="margin:0 0 0.4rem; color:#fbbf24;">${this.escapeHtml(topic.title)}</h4>
      <ul style="margin:0 0 0.6rem; padding-left:1.2rem;">
        ${topic.points.map(p => `<li>${this.escapeHtml(p)}</li>`).join("")}
      </ul>
      <pre><code>${this.escapeHtml(topic.code)}</code></pre>
    `;
  },

  renderCatalog(container, tasks, progress, role, filters, handlers) {
    const q = (filters.search || "").toLowerCase();
    const filtered = tasks.filter(t => {
      const topicTitle = (window.JSLabData.topics.find(x => x.id === t.topicId)?.title || "").toLowerCase();
      const matchesSearch = t.title.toLowerCase().includes(q) || topicTitle.includes(q);
      const isSolved = Boolean(progress[t.id]);
      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "solved" && isSolved) ||
        (filters.status === "unsolved" && !isSolved);
      return matchesSearch && matchesStatus;
    });

    const total = tasks.length;
    const solved = tasks.filter(t => progress[t.id]).length;
    document.getElementById("statTotal").textContent = String(total);
    document.getElementById("statSolved").textContent = String(solved);
    document.getElementById("statPercent").textContent = total ? Math.round((solved / total) * 100) + "%" : "0%";

    container.innerHTML = "";
    if (!filtered.length) {
      container.innerHTML = "<p class='muted'>Няма задачи, отговарящи на търсенето.</p>";
      return;
    }

    filtered.forEach(task => {
      const isSolved = Boolean(progress[task.id]);
      const topic = window.JSLabData.topics.find(x => x.id === task.topicId);
      const card = document.createElement("article");
      card.className = "task-card";
      card.innerHTML = `
        <div class="task-card-header">
          <h3>${this.escapeHtml(task.title)}</h3>
          <span class="badge ${isSolved ? "solved" : ""}">${isSolved ? "Решена" : task.difficulty}</span>
        </div>
        <p>${this.escapeHtml(topic ? topic.title : "DOM")}</p>
        <p>${this.escapeHtml(task.description)}</p>
        <div class="task-card-actions">
          <button class="btn small primary open-btn">Отвори</button>
          ${role === "teacher" ? `<button class="btn small secondary edit-btn">Редактирай</button><button class="btn small danger del-btn">Изтрий</button>` : ""}
        </div>
      `;
      card.querySelector(".open-btn").addEventListener("click", () => handlers.onOpen(task.id));
      if (role === "teacher") {
        card.querySelector(".edit-btn").addEventListener("click", () => handlers.onEdit(task));
        card.querySelector(".del-btn").addEventListener("click", () => handlers.onDelete(task.id));
      }
      container.appendChild(card);
    });
  },

  renderResults({ tests, logs, mutations }) {
    const testBox = document.getElementById("testResults");
    const consoleBox = document.getElementById("consoleOutput");
    const mutBox = document.getElementById("mutationLog");

    if (tests && tests.length) {
      testBox.innerHTML = tests
        .map(t => `<div class="test-item ${t.pass ? "pass" : "fail"}"><strong>${t.pass ? "✓" : "✗"} ${this.escapeHtml(t.name)}</strong><br><small>${this.escapeHtml(t.detail || "")}</small></div>`)
        .join("");
    }

    if (logs && logs.length) {
      consoleBox.innerHTML = logs
        .map(l => `<div class="log-line ${l.type === "error" ? "error" : ""}">${this.escapeHtml(l.text)}</div>`)
        .join("");
    } else {
      consoleBox.innerHTML = "<p class='muted'>Няма изход в конзолата.</p>";
    }

    if (mutations && mutations.length) {
      mutBox.innerHTML = mutations
        .map(m => `<div class="log-line">${this.escapeHtml(m)}</div>`)
        .join("");
    } else {
      mutBox.innerHTML = "<p class='muted'>Няма засечени DOM промени при това изпълнение.</p>";
    }
  },

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
};
