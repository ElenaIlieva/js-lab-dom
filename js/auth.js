// Автентикация и регистрация за роли Ученик и Преподавател
window.JSLabAuth = {
  hashPassword(password) {
    // Прост детерминистичен хеш за демо localStorage среда (в реална система се ползва bcrypt/Argon2 на сървър)
    let hash = 2166136261;
    for (let i = 0; i < password.length; i++) {
      hash ^= password.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return "h_" + (hash >>> 0).toString(16);
  },

  seedDemoUsers() {
    const users = window.JSLabStorage.getUsers();
    if (users.length > 0) return;

    const demoUsers = [
      {
        id: "u_student_demo",
        name: "Иван Петров",
        username: "student",
        email: "student@school.bg",
        role: "student",
        passwordHash: this.hashPassword("123456")
      },
      {
        id: "u_teacher_demo",
        name: "Елена Димитрова",
        username: "teacher",
        email: "teacher@school.bg",
        role: "teacher",
        passwordHash: this.hashPassword("123456")
      }
    ];
    window.JSLabStorage.saveUsers(demoUsers);
  },

  register({ name, username, email, role, password }) {
    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    const validRole = role === "teacher" ? "teacher" : "student";

    if (!cleanName || !cleanUsername || !cleanEmail || password.length < 6) {
      return { ok: false, message: "Попълни всички полета коректно (парола мин. 6 символа)." };
    }

    const users = window.JSLabStorage.getUsers();
    const exists = users.some(
      u => u.username.toLowerCase() === cleanUsername || u.email.toLowerCase() === cleanEmail
    );
    if (exists) {
      return { ok: false, message: "Вече съществува профил с този имейл или потребителско име." };
    }

    const newUser = {
      id: "u_" + Date.now(),
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      role: validRole,
      passwordHash: this.hashPassword(password)
    };

    users.push(newUser);
    window.JSLabStorage.saveUsers(users);

    const session = {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      role: newUser.role
    };
    window.JSLabStorage.saveSession(session);
    return { ok: true, session };
  },

  login(identifier, password) {
    const cleanId = identifier.trim().toLowerCase();
    const users = window.JSLabStorage.getUsers();
    const user = users.find(
      u => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
    );

    if (!user || user.passwordHash !== this.hashPassword(password)) {
      return { ok: false, message: "Невалидно потребителско име/имейл или парола." };
    }

    const session = {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role
    };
    window.JSLabStorage.saveSession(session);
    return { ok: true, session };
  },

  logout() {
    window.JSLabStorage.saveSession(null);
  }
};
