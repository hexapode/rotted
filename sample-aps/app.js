const form = document.querySelector("#todo-form");
const input = document.querySelector("#new-todo");
const list = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const clearButton = document.querySelector("#clear-completed");

let todos = JSON.parse(localStorage.getItem("tiny-todos") || "[]");

function saveTodos() {
  localStorage.setItem("tiny-todos", JSON.stringify(todos));
}

function render() {
  list.replaceChildren();
  emptyState.hidden = todos.length > 0;
  clearButton.hidden = !todos.some((todo) => todo.done);

  for (const todo of todos) {
    const item = document.createElement("li");
    item.className = `todo${todo.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", `Complete ${todo.text}`);
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      saveTodos();
      render();
    });

    const text = document.createElement("span");
    text.textContent = todo.text;

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      todos = todos.filter((item) => item.id !== todo.id);
      saveTodos();
      render();
    });

    item.append(checkbox, text, remove);
    list.append(item);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ id: crypto.randomUUID(), text, done: false });
  saveTodos();
  form.reset();
  input.focus();
  render();
});

clearButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
});

render();
