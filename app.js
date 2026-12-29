// Главен контролер, свързващ автентикацията и модулите на JS Lab
document.addEventListener("DOMContentLoaded", () => {
  window.JSLabAuth.seedDemoUsers();

  let session = window.JSLabStorage.getSession();
  let tasks = window.JSLabStorage.getTasks();
  let progress = {};
  let currentTaskId = tasks[0]?.id || "";

  const els = {
    authScreen: document.getElementById("authScreen"),
    appShell: document.getElementById("appShell"),
    tabLogin: document.getElementById("tabLogin"),
    tabRegister: document.getElementById("tabRegister"),
    loginForm: document.getElementById("loginForm"),
    registerForm: document.getElementById("registerForm"),
    loginError: document.getElementById("loginError"),
    registerError: document.getElementById("registerError"),
    logoutBtn: document.getElementById("logoutBtn"),
    profileBadge: document.getElementById("profileBadge"),
    taskSelect: document.getElementById("taskSelect"),
    taskStatusBadge: document.getElementById("taskStatusBadge"),
    taskTitle: document.getElementById("taskTitle"),
    taskMeta: document.getElementById("taskMeta"),
    taskDescription: document.getElementById("taskDescription"),
    taskHint: document.getElementById("taskHint"),
    taskHtmlPreview: document.getElementById("taskHtmlPreview"),
    codeEditor: document.getElementById("codeEditor"),
    lineNumbers: document.getElementById("lineNumbers"),
    sandboxFrame: document.getElementById("sandboxFrame"),
    inlineTheoryPanel: document.getElementById("inlineTheoryPanel"),
    blitzBanner: document.getElementById("blitzBanner"),
    blitzTimer: document.getElementById("blitzTimer"),
    taskModal: document.getElementById("taskModal")
  };

  const editorApi = window.JSLabEditor.init(els.codeEditor, els.lineNumbers, (val) => {
    if (session && currentTaskId) {
      window.JSLabStorage.saveCode(session.id, currentTaskId, val);
    }
  });

  function showAuthError(el, msg) {
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function clearAuthErrors() {
    els.loginError.classList.add("hidden");
    els.registerError.classList.add("hidden");
  }

  function switchAuthTab(mode) {
    clearAuthErrors();
    const isLogin = mode === "login";
    els.tabLogin.classList.toggle("active", isLogin);
    els.tabRegister.classList.toggle("active", !isLogin);
    els.loginForm.classList.toggle("hidden", !isLogin);
    els.registerForm.classList.toggle("hidden", isLogin);
  }

  function switchView(viewName) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.getElementById("view-" + viewName)?.classList.add("active");
    document.querySelector(`.nav-btn[data-view="${viewName}"]`)?.classList.add("active");
  }

  function applyRolePermissions() {
    const isTeacher = session?.role === "teacher";
    document.querySelectorAll(".teacher-only").forEach(el => el.classList.toggle("hidden", !isTeacher));
    const roleLabel = isTeacher ? "Преподавател" : "Ученик";
    els.profileBadge.textContent = `${session.name} (${roleLabel})`;
  }

  function renderTaskSelect() {
    els.taskSelect.innerHTML = tasks.map(t => `<option value="${t.id}">${t.title}</option>`).join("");
    if (tasks.some(t => t.id === currentTaskId)) {
      els.taskSelect.value = currentTaskId;
    } else if (tasks.length) {
      currentTaskId = tasks[0].id;
      els.taskSelect.value = currentTaskId;
    }
  }

  function loadTask(taskId) {
    if (!session) return;
    const task = tasks.find(t => t.id === taskId) || tasks[0];
    if (!task) return;
    currentTaskId = task.id;
    renderTaskSelect();

    els.taskTitle.textContent = task.title;
    const topic = window.JSLabData.topics.find(x => x.id === task.topicId);
    els.taskMeta.textContent = `${task.difficulty} • ${topic ? topic.title.replace(/^\d+\.\s*/, "") : "DOM"}`;
    els.taskDescription.textContent = task.description;
    els.taskHint.textContent = task.hint || "Прегледай теорията към темата.";
    els.taskHtmlPreview.textContent = task.html;
    els.codeEditor.value = window.JSLabStorage.getSavedCode(session.id, task.id, task.starterCode);
    editorApi.updateLines();

    const solved = Boolean(progress[task.id]);
    els.taskStatusBadge.textContent = solved ? "Решена" : "Незапочната";
    els.taskStatusBadge.classList.toggle("solved", solved);

    window.JSLabUI.renderInlineTheory(els.inlineTheoryPanel, task.topicId);
    window.JSLabBlitz.stop(els.codeEditor, els.blitzBanner);
    window.JSLabSandbox.run(els.sandboxFrame, task.html, "", false, "");
  }

  function renderCatalogView() {
    if (!session) return;
    window.JSLabUI.renderCatalog(
      document.getElementById("catalogList"),
      tasks,
      progress,
      session.role,
      {
        search: document.getElementById("searchInput").value,
        status: document.getElementById("statusFilter").value
      },
      {
        onOpen: (id) => {
          loadTask(id);
          switchView("workspace");
        },
        onEdit: (task) => {
          if (session.role !== "teacher") return;
          window.JSLabTeacher.openModal(els.taskModal, document.getElementById("formTopicId"), task);
        },
        onDelete: (id) => {
          if (session.role !== "teacher") return;
          tasks = tasks.filter(t => t.id !== id);
          window.JSLabStorage.saveTasks(tasks);
          renderTaskSelect();
          renderCatalogView();
        }
      }
    );
  }

  function enterApp(activeSession) {
    session = activeSession;
    progress = window.JSLabStorage.getProgress(session.id);
    els.authScreen.classList.add("hidden");
    els.appShell.classList.remove("hidden");

    applyRolePermissions();
    window.JSLabUI.renderTheory(document.getElementById("theoryGrid"), (topicId) => {
      const match = tasks.find(t => t.topicId === topicId) || tasks[0];
      if (match) loadTask(match.id);
      switchView("workspace");
    });
    renderTaskSelect();
    loadTask(currentTaskId);
    renderCatalogView();
    switchView("theory");
  }

  // Събития за вход и регистрация
  els.tabLogin.addEventListener("click", () => switchAuthTab("login"));
  els.tabRegister.addEventListener("click", () => switchAuthTab("register"));

  els.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAuthErrors();
    const res = window.JSLabAuth.login(
      document.getElementById("loginIdentifier").value,
      document.getElementById("loginPassword").value
    );
    if (!res.ok) {
      showAuthError(els.loginError, res.message);
      return;
    }
    enterApp(res.session);
  });

  els.registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAuthErrors();
    const res = window.JSLabAuth.register({
      name: document.getElementById("regName").value,
      username: document.getElementById("regUsername").value,
      email: document.getElementById("regEmail").value,
      role: document.getElementById("regRole").value,
      password: document.getElementById("regPassword").value
    });
    if (!res.ok) {
      showAuthError(els.registerError, res.message);
      return;
    }
    enterApp(res.session);
  });

  document.getElementById("demoStudentBtn").addEventListener("click", () => {
    const res = window.JSLabAuth.login("student", "123456");
    if (res.ok) enterApp(res.session);
  });

  document.getElementById("demoTeacherBtn").addEventListener("click", () => {
    const res = window.JSLabAuth.login("teacher", "123456");
    if (res.ok) enterApp(res.session);
  });

  els.logoutBtn.addEventListener("click", () => {
    window.JSLabBlitz.stop(els.codeEditor, els.blitzBanner);
    window.JSLabAuth.logout();
    session = null;
    els.appShell.classList.add("hidden");
    els.authScreen.classList.remove("hidden");
    switchAuthTab("login");
  });

  // Навигация и табове
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab)?.classList.add("active");
    });
  });

  els.taskSelect.addEventListener("change", (e) => loadTask(e.target.value));

  document.getElementById("toggleTheoryBtn").addEventListener("click", () => {
    els.inlineTheoryPanel.classList.toggle("hidden");
  });

  document.getElementById("runTestsBtn").addEventListener("click", () => {
    const task = tasks.find(t => t.id === currentTaskId);
    if (!task) return;
    window.JSLabSandbox.run(els.sandboxFrame, task.html, els.codeEditor.value, true, task.testScript);
  });

  document.getElementById("resetTaskBtn").addEventListener("click", () => {
    const task = tasks.find(t => t.id === currentTaskId);
    if (!task || !session) return;
    els.codeEditor.value = task.starterCode;
    window.JSLabStorage.saveCode(session.id, task.id, task.starterCode);
    editorApi.updateLines();
    window.JSLabSandbox.run(els.sandboxFrame, task.html, "", false, "");
  });

  document.getElementById("showSolutionBtn").addEventListener("click", () => {
    if (session?.role !== "teacher") return;
    const task = tasks.find(t => t.id === currentTaskId);
    if (!task || !task.solution) return;
    els.codeEditor.value = task.solution;
    window.JSLabStorage.saveCode(session.id, task.id, task.solution);
    editorApi.updateLines();
  });

  document.getElementById("blitzBtn").addEventListener("click", () => {
    window.JSLabBlitz.start(els.codeEditor, els.blitzBanner, els.blitzTimer, () => {
      alert("Времето изтече! Редакторът е заключен.");
    });
  });

  document.getElementById("stopBlitzBtn").addEventListener("click", () => {
    window.JSLabBlitz.stop(els.codeEditor, els.blitzBanner);
  });

  window.addEventListener("message", (event) => {
    if (!event.data || event.data.source !== "jslab-sandbox" || !session) return;
    window.JSLabUI.renderResults(event.data);

    if (Array.isArray(event.data.tests) && event.data.tests.length > 0) {
      const allPass = event.data.tests.every(t => t.pass);
      if (allPass) {
        progress[currentTaskId] = true;
        window.JSLabStorage.setTaskSolved(session.id, currentTaskId, true);
        els.taskStatusBadge.textContent = "Решена";
        els.taskStatusBadge.classList.add("solved");
        renderCatalogView();
      }
    }
  });

  document.getElementById("searchInput").addEventListener("input", renderCatalogView);
  document.getElementById("statusFilter").addEventListener("change", renderCatalogView);
  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (!session) return;
    window.JSLabStorage.clearProgress(session.id);
    progress = {};
    loadTask(currentTaskId);
    renderCatalogView();
  });

  document.getElementById("openAddTaskBtn").addEventListener("click", () => {
    if (session?.role !== "teacher") return;
    window.JSLabTeacher.openModal(els.taskModal, document.getElementById("formTopicId"));
  });
  document.getElementById("closeModalBtn").addEventListener("click", () => window.JSLabTeacher.closeModal(els.taskModal));
  document.getElementById("cancelModalBtn").addEventListener("click", () => window.JSLabTeacher.closeModal(els.taskModal));
  document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (session?.role !== "teacher") return;
    tasks = window.JSLabTeacher.saveFromForm(tasks);
    window.JSLabStorage.saveTasks(tasks);
    window.JSLabTeacher.closeModal(els.taskModal);
    renderTaskSelect();
    renderCatalogView();
  });

  if (session) {
    enterApp(session);
  } else {
    els.authScreen.classList.remove("hidden");
    els.appShell.classList.add("hidden");
  }
});
