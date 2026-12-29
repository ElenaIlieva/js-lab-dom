// Безопасно изпълнение на ученически код в sandboxed iframe + MutationObserver
window.JSLabSandbox = {
  buildSrcDoc(html, userCode, testScript) {
    const closeScript = "</" + "script>";
    const safeUserCode = userCode.replace(/<\/script>/gi, "<\\/script>");
    const safeTestScript = (testScript || "return [];").replace(/<\/script>/gi, "<\\/script>");

    return `<!DOCTYPE html>
<html lang="bg">
<head>
  <meta charset="UTF-8" />
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; color: #0f172a; background: #ffffff; }
  </style>
</head>
<body>
  <div id="app">${html}</div>
  <script>
    (function () {
      const logs = [];
      const mutations = [];
      const send = (payload) => window.parent.postMessage({ source: 'jslab-sandbox', ...payload }, '*');

      const origLog = console.log;
      console.log = function (...args) {
        logs.push({ type: 'log', text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') });
        origLog.apply(console, args);
      };

      const target = document.getElementById('app');
      const observer = new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === 'childList') {
            if (r.addedNodes.length) {
              mutations.push('Добавени възли (' + r.addedNodes.length + ') в <' + r.target.tagName.toLowerCase() + '>');
            }
            if (r.removedNodes.length) {
              mutations.push('Премахнати възли (' + r.removedNodes.length + ') от <' + r.target.tagName.toLowerCase() + '>');
            }
          } else if (r.type === 'attributes') {
            mutations.push('Променен атрибут "' + r.attributeName + '" на <' + r.target.tagName.toLowerCase() + '>');
          }
        }
      });
      observer.observe(target, { childList: true, subtree: true, attributes: true });

      window.addEventListener('error', (e) => {
        logs.push({ type: 'error', text: 'Грешка: ' + e.message });
      });

      try {
        ${safeUserCode}
      } catch (err) {
        logs.push({ type: 'error', text: 'Изключение в кода: ' + err.message });
      }

      let tests = [];
      if (${Boolean(testScript)}) {
        try {
          tests = (function () {
            ${safeTestScript}
          })();
        } catch (err) {
          tests = [{ name: 'Изпълнение на тестове', pass: false, detail: err.message }];
        }
      }

      setTimeout(() => {
        send({ logs, mutations, tests });
      }, 40);
    })();
  ${closeScript}
</body>
</html>`;
  },

  run(iframe, html, userCode, runTests = false, testScript = "") {
    iframe.srcdoc = this.buildSrcDoc(html, userCode, runTests ? testScript : "");
  }
};
