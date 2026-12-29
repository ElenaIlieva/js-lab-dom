// Управление на localStorage за потребители, сесия, задачи, код и напредък
window.JSLabStorage = {
  KEYS: {
    USERS: "jslab_users_v1",
    SESSION: "jslab_session_v1",
    TASKS: "jslab_tasks_v2",
    PROGRESS: "jslab_progress_v2",
    CODE: "jslab_code_v2"
  },

  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.USERS)) || [];
    } catch {
      return [];
    }
  },

  saveUsers(users) {
    localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
  },

  getSession() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.SESSION)) || null;
    } catch {
      return null;
    }
  },

  saveSession(session) {
    if (session) {
      localStorage.setItem(this.KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(this.KEYS.SESSION);
    }
  },

  getTasks() {
    const data = window.JSLabData ? [...window.JSLabData.defaultTasks] : [];
    const raw = localStorage.getItem(this.KEYS.TASKS);
    if (!raw) return data;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : data;
    } catch {
      return data;
    }
  },

  saveTasks(tasks) {
    localStorage.setItem(this.KEYS.TASKS, JSON.stringify(tasks));
  },

  getProgress(userId = "guest") {
    try {
      const all = JSON.parse(localStorage.getItem(this.KEYS.PROGRESS)) || {};
      return all[userId] || {};
    } catch {
      return {};
    }
  },

  setTaskSolved(userId, taskId, isSolved) {
    try {
      const all = JSON.parse(localStorage.getItem(this.KEYS.PROGRESS)) || {};
      all[userId] = all[userId] || {};
      all[userId][taskId] = Boolean(isSolved);
      localStorage.setItem(this.KEYS.PROGRESS, JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  },

  clearProgress(userId) {
    try {
      const all = JSON.parse(localStorage.getItem(this.KEYS.PROGRESS)) || {};
      delete all[userId];
      localStorage.setItem(this.KEYS.PROGRESS, JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  },

  getSavedCode(userId, taskId, fallback) {
    try {
      const all = JSON.parse(localStorage.getItem(this.KEYS.CODE)) || {};
      const userMap = all[userId] || {};
      return typeof userMap[taskId] === "string" ? userMap[taskId] : fallback;
    } catch {
      return fallback;
    }
  },

  saveCode(userId, taskId, code) {
    try {
      const all = JSON.parse(localStorage.getItem(this.KEYS.CODE)) || {};
      all[userId] = all[userId] || {};
      all[userId][taskId] = code;
      localStorage.setItem(this.KEYS.CODE, JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  }
};
