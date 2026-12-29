// Учебни теми и задачи от презентацията „02. JavaScript-for-Front-End-DOM.pptx“
window.JSLabData = {
  topics: [
    {
      id: "dom-intro",
      title: "1. Какво е DOM (Document Object Model)",
      points: [
        "Браузърът представя HTML документа като дървовидна структура от възли (DOM tree).",
        "Всеки HTML елемент е обект със свойства (properties), методи (methods) и събития (events).",
        "Чрез DOM можем да намираме, променяме, добавяме и изтриваме HTML елементи."
      ],
      code: "const title = document.getElementById('title');\nconsole.log(title.textContent);"
    },
    {
      id: "dom-manipulations",
      title: "2. DOM манипулации и селектори",
      points: [
        "Селектиране: getElementById(), getElementsByTagName(), getElementsByClassName(), querySelector(), querySelectorAll().",
        "Промяна на съдържание и стил: innerHTML, textContent, value, style.property.",
        "Динамично създаване и изтриване: createElement(), appendChild(), remove(), removeChild()."
      ],
      code: "const items = document.querySelectorAll('ul#items li');\nconst p = document.createElement('p');\np.textContent = 'Нов елемент';"
    },
    {
      id: "properties-attributes",
      title: "3. DOM свойства и HTML атрибути",
      points: [
        "Атрибутите се дефинират в HTML, а свойствата живеят в DOM обекта.",
        "Основни свойства: textContent (текст), innerHTML (HTML), value (стойност на input/textarea).",
        "Методи за атрибути: getAttribute(), setAttribute(), removeAttribute(), hasAttribute() и classList.add()/remove()."
      ],
      code: "const input = document.getElementById('password');\ninput.setAttribute('name', 'password');\ninput.classList.add('active');"
    },
    {
      id: "parents-children",
      title: "4. Родителски и дъщерни елементи",
      points: [
        "Достъп до родител: .parentNode или .parentElement.",
        "Достъп до деца: .children (връща HTMLCollection от елементи).",
        "appendChild() добавя като последно дете, а prepend() като първо."
      ],
      code: "const div = document.getElementsByTagName('div')[0];\nconst children = div.children;\nconst parent = children[0].parentNode;"
    },
    {
      id: "dom-events",
      title: "5. Работа с DOM събития",
      points: [
        "Събитията (click, input, change и др.) позволяват реакция на потребителски действия.",
        "Закачане на слушател: element.addEventListener('click', handler).",
        "Функцията-обработчик се изпълнява едва когато събитието настъпи."
      ],
      code: "const btn = document.getElementById('btn');\nbtn.addEventListener('click', () => console.log('Клик!'));"
    }
  ],

  defaultTasks: [
    {
      id: "sum-numbers",
      topicId: "dom-manipulations",
      title: "Sum Numbers",
      difficulty: "Лесна",
      description: "Напиши функция calc(), която прочита стойностите от полетата #num1 и #num2, събира ги като числа и записва резултата в полето #sum.",
      hint: "Използвай document.getElementById('...').value и преобразувай текстовите стойности с Number().",
      html: `<div style="font-family: sans-serif; padding: 12px;">
  <input type="text" id="num1" value="12" style="width:70px;" /> +
  <input type="text" id="num2" value="30" style="width:70px;" /> =
  <input type="text" id="sum" readonly="readonly" style="width:80px;" />
  <input type="button" id="calcBtn" value="Calc" onclick="calc()" />
</div>`,
      starterCode: `function calc() {
  // TODO: sum = num1 + num2
  
}`,
      solution: `function calc() {
  let num1 = document.getElementById('num1').value;
  let num2 = document.getElementById('num2').value;
  let sum = Number(num1) + Number(num2);
  document.getElementById('sum').value = sum;
}`,
      testScript: `
        const results = [];
        if (typeof calc !== 'function') {
          results.push({ name: 'Функцията calc() е дефинирана', pass: false, detail: 'Липсва function calc()' });
        } else {
          document.getElementById('num1').value = '12';
          document.getElementById('num2').value = '30';
          calc();
          const r1 = document.getElementById('sum').value;
          results.push({ name: '12 + 30 = 42', pass: r1 === '42', detail: 'Очаквано: 42, Получено: ' + r1 });

          document.getElementById('num1').value = '-5';
          document.getElementById('num2').value = '15.5';
          calc();
          const r2 = document.getElementById('sum').value;
          results.push({ name: '-5 + 15.5 = 10.5', pass: r2 === '10.5', detail: 'Очаквано: 10.5, Получено: ' + r2 });
        }
        return results;
      `
    },
    {
      id: "collect-list-items",
      topicId: "dom-manipulations",
      title: "Collect List Items",
      difficulty: "Лесна",
      description: 'Напиши функция extractText(), която обхожда всички <li> елементи в <ul id="items"> и добавя текста им (всеки на нов ред) в <textarea id="result">.',
      hint: "Използвай document.querySelectorAll('ul#items li') и цикъл for...of с node.textContent + '\n'.",
      html: `<div style="font-family: sans-serif; padding: 12px;">
  <ul id="items">
    <li>first item</li>
    <li>second item</li>
    <li>third item</li>
  </ul>
  <textarea id="result" rows="4" cols="30"></textarea><br />
  <button id="extractBtn" onclick="extractText()">Extract Text</button>
</div>`,
      starterCode: `function extractText() {
  // TODO: извлечи текста от ul#items li в #result
  
}`,
      solution: `function extractText() {
  let itemNodes = document.querySelectorAll("ul#items li");
  let textarea = document.querySelector("#result");
  for (let node of itemNodes) {
    textarea.value += node.textContent + "\n";
  }
}`,
      testScript: `
        const results = [];
        if (typeof extractText !== 'function') {
          results.push({ name: 'Функцията extractText() е дефинирана', pass: false, detail: 'Липсва function extractText()' });
        } else {
          const ta = document.querySelector('#result');
          ta.value = '';
          extractText();
          const expected = 'first item\nsecond item\nthird item';
          const actual = ta.value.trim();
          results.push({
            name: 'Извлечен е текстът от всички <li> елементи',
            pass: actual === expected,
            detail: actual === expected ? 'Всички редове съвпадат.' : 'Получено: ' + JSON.stringify(actual)
          });
        }
        return results;
      `
    },
    {
      id: "list-of-items",
      topicId: "dom-events",
      title: "List of Items",
      difficulty: "Средна",
      description: "Напиши функция addItem(), която прочита текста от #newItemText, създава нов <li> елемент, добавя го към #items и изчиства входното поле.",
      hint: "Използвай document.createElement('li'), document.createTextNode(text) и appendChild().",
      html: `<div style="font-family: sans-serif; padding: 12px;">
  <h3 style="margin-top:0;">List of Items</h3>
  <ul id="items">
    <li>First</li>
    <li>Second</li>
  </ul>
  <input type="text" id="newItemText" placeholder="Нов елемент..." />
  <input type="button" id="addBtn" value="Add" onclick="addItem()" />
</div>`,
      starterCode: `function addItem() {
  // TODO: Add new item to the list
  
}`,
      solution: `function addItem() {
  let text = document.getElementById('newItemText').value;
  let li = document.createElement("li");
  li.appendChild(document.createTextNode(text));
  document.getElementById("items").appendChild(li);
  document.getElementById('newItemText').value = '';
}`,
      testScript: `
        const results = [];
        if (typeof addItem !== 'function') {
          results.push({ name: 'Функцията addItem() е дефинирана', pass: false, detail: 'Липсва function addItem()' });
        } else {
          const input = document.getElementById('newItemText');
          const list = document.getElementById('items');
          const beforeCount = list.children.length;
          input.value = 'Third';
          addItem();
          const afterCount = list.children.length;
          results.push({
            name: 'Добавен е нов <li> елемент',
            pass: afterCount === beforeCount + 1,
            detail: 'Преди: ' + beforeCount + ', След: ' + afterCount
          });
          const lastText = list.lastElementChild ? list.lastElementChild.textContent.trim() : '';
          results.push({
            name: 'Последният елемент съдържа текста "Third"',
            pass: lastText === 'Third',
            detail: 'Получено: ' + lastText
          });
          results.push({
            name: 'Полето #newItemText е изчистено след добавяне',
            pass: input.value === '',
            detail: 'Стойност след добавяне: ' + JSON.stringify(input.value)
          });
        }
        return results;
      `
    },
    {
      id: "add-delete-items",
      topicId: "parents-children",
      title: "Add / Delete Items",
      difficulty: "Трудна",
      description: 'Напиши функция solve(), която добавя нов <li> елемент в #items по текста от #newText (ако не е празен) и поставя след него линк <a href="#">[Delete]</a>, който изтрива съответния <li> при клик.',
      hint: "Закачи addEventListener('click', deleteItem) към създадения <a> елемент и извикай listItem.remove().",
      html: `<div style="font-family: sans-serif; padding: 12px;">
  <h3 style="margin-top:0;">List of Items</h3>
  <ul id="items"></ul>
  <input type="text" id="newText" placeholder="Въведи елемент..." />
  <input type="button" id="addBtn" value="Add" onclick="solve()" />
</div>`,
      starterCode: `function solve() {
  // TODO: добави елемент с [Delete] линк
  
}`,
      solution: `function solve() {
  let newElement = document.getElementById("newText").value;
  let list = document.getElementById("items");
  if (newElement.length === 0) return;
  let listItem = document.createElement("li");
  listItem.textContent = newElement;
  let remove = document.createElement("a");
  let linkText = document.createTextNode("[Delete]");
  remove.appendChild(linkText);
  remove.href = "#";
  remove.addEventListener("click", deleteItem);
  listItem.appendChild(remove);
  list.appendChild(listItem);
  function deleteItem() {
    listItem.remove();
  }
}`,
      testScript: `
        const results = [];
        if (typeof solve !== 'function') {
          results.push({ name: 'Функцията solve() е дефинирана', pass: false, detail: 'Липсва function solve()' });
        } else {
          const input = document.getElementById('newText');
          const list = document.getElementById('items');
          list.innerHTML = '';
          input.value = '';
          solve();
          results.push({
            name: 'Празен вход не добавя елемент',
            pass: list.children.length === 0,
            detail: 'Брой елементи: ' + list.children.length
          });
          input.value = 'First';
          solve();
          const li = list.firstElementChild;
          const delLink = li ? li.querySelector('a') : null;
          results.push({
            name: 'Добавен е елемент с линк [Delete]',
            pass: !!(li && delLink && delLink.textContent.includes('Delete')),
            detail: delLink ? 'Намерен линк: ' + delLink.textContent : 'Липсва <a> линк'
          });
          if (delLink) delLink.click();
          results.push({
            name: 'Клик върху [Delete] премахва елемента',
            pass: list.children.length === 0,
            detail: 'Останали елементи след клик: ' + list.children.length
          });
        }
        return results;
      `
    }
  ]
};
