// Функционалност за роля Преподавател (CRUD за задачи)
window.JSLabTeacher = {
  openModal(modal, topicSelect, task = null) {
    topicSelect.innerHTML = window.JSLabData.topics
      .map(t => `<option value="${t.id}">${t.title}</option>`)
      .join("");

    document.getElementById("editTaskId").value = task ? task.id : "";
    document.getElementById("formTitle").value = task ? task.title : "";
    document.getElementById("formTopicId").value = task ? task.topicId : window.JSLabData.topics[0].id;
    document.getElementById("formDifficulty").value = task ? task.difficulty : "Лесна";
    document.getElementById("formDescription").value = task ? task.description : "";
    document.getElementById("formHint").value = task ? task.hint || "" : "";
    document.getElementById("formHtml").value = task ? task.html : "";
    document.getElementById("formStarterCode").value = task ? task.starterCode : "";
    document.getElementById("formSolution").value = task ? task.solution || "" : "";

    modal.classList.remove("hidden");
  },

  closeModal(modal) {
    modal.classList.add("hidden");
  },

  saveFromForm(tasks) {
    const existingId = document.getElementById("editTaskId").value.trim();
    const id = existingId || ("task-" + Date.now());
    const taskObj = {
      id,
      topicId: document.getElementById("formTopicId").value,
      title: document.getElementById("formTitle").value.trim(),
      difficulty: document.getElementById("formDifficulty").value,
      description: document.getElementById("formDescription").value.trim(),
      hint: document.getElementById("formHint").value.trim(),
      html: document.getElementById("formHtml").value,
      starterCode: document.getElementById("formStarterCode").value,
      solution: document.getElementById("formSolution").value,
      testScript: existingId
        ? (tasks.find(t => t.id === existingId)?.testScript || "return [];")
        : "return [{ name: 'Кодът се изпълни без грешка', pass: true, detail: 'Персонализирана задача' }];"
    };

    if (existingId) {
      return tasks.map(t => (t.id === existingId ? taskObj : t));
    }
    return [...tasks, taskObj];
  }
};
