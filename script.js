const STORAGE_KEY = "private-todo-calendar-v1";
const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

const todoForm = document.querySelector("#todo-form");
const titleInput = document.querySelector("#todo-title");
const dateInput = document.querySelector("#todo-date");
const priorityInput = document.querySelector("#todo-priority");
const noteInput = document.querySelector("#todo-note");
const filterSelect = document.querySelector("#todo-filter");
const todoList = document.querySelector("#todo-list");
const todoEmpty = document.querySelector("#todo-empty");
const template = document.querySelector("#todo-item-template");
const calendarTitle = document.querySelector("#calendar-title");
const calendarWeekdays = document.querySelector("#calendar-weekdays");
const calendarGrid = document.querySelector("#calendar-grid");
const prevMonthBtn = document.querySelector("#prev-month");
const nextMonthBtn = document.querySelector("#next-month");

let currentMonth = new Date();
currentMonth.setDate(1);

let todos = loadTodos();

weekdays.forEach((day) => {
  const el = document.createElement("div");
  el.textContent = day;
  calendarWeekdays.append(el);
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const dueDate = dateInput.value;
  const priority = priorityInput.value;
  const note = noteInput.value.trim();

  if (!title || !dueDate) {
    return;
  }

  todos.push({
    id: crypto.randomUUID(),
    title,
    dueDate,
    priority,
    note,
    done: false,
    createdAt: new Date().toISOString(),
  });

  saveTodos();
  todoForm.reset();
  priorityInput.value = "中";
  render();
});

filterSelect.addEventListener("change", renderTodoList);
prevMonthBtn.addEventListener("click", () => {
  currentMonth.setMonth(currentMonth.getMonth() - 1);
  renderCalendar();
});
nextMonthBtn.addEventListener("click", () => {
  currentMonth.setMonth(currentMonth.getMonth() + 1);
  renderCalendar();
});

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  renderTodoList();
  renderCalendar();
}

function renderTodoList() {
  todoList.innerHTML = "";

  const filter = filterSelect.value;
  const visibleTodos = todos
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .filter((todo) => {
      if (filter === "done") return todo.done;
      if (filter === "open") return !todo.done;
      return true;
    });

  todoEmpty.hidden = visibleTodos.length !== 0;

  visibleTodos.forEach((todo) => {
    const node = template.content.firstElementChild.cloneNode(true);
    const check = node.querySelector(".todo-check");
    const title = node.querySelector(".todo-title");
    const badge = node.querySelector(".badge");
    const meta = node.querySelector(".todo-meta");
    const note = node.querySelector(".todo-note");
    const delBtn = node.querySelector(".delete-btn");

    title.textContent = todo.title;
    badge.textContent = `優先度: ${todo.priority}`;
    meta.textContent = `期限: ${formatDate(todo.dueDate)}`;
    note.textContent = todo.note || "";
    note.hidden = !todo.note;
    check.checked = todo.done;
    node.classList.toggle("done", todo.done);

    check.addEventListener("change", () => {
      todo.done = check.checked;
      saveTodos();
      render();
    });

    delBtn.addEventListener("click", () => {
      todos = todos.filter((item) => item.id !== todo.id);
      saveTodos();
      render();
    });

    todoList.append(node);
  });
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  calendarTitle.textContent = `${year}年 ${month + 1}月`;

  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  for (let i = 0; i < startDay; i += 1) {
    const dayNum = prevMonthDays - startDay + i + 1;
    calendarGrid.append(createDayCell(dayNum, true, year, month - 1));
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    calendarGrid.append(createDayCell(day, false, year, month));
  }

  const totalCells = calendarGrid.children.length;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let i = 1; i <= trailing; i += 1) {
    calendarGrid.append(createDayCell(i, true, year, month + 1));
  }
}

function createDayCell(dayNum, isOtherMonth, year, monthIndex) {
  const cell = document.createElement("div");
  cell.className = "calendar-day";
  if (isOtherMonth) {
    cell.classList.add("other-month");
  }

  const actualDate = new Date(year, monthIndex, dayNum);
  const dateKey = toDateKey(actualDate);

  if (toDateKey(new Date()) === dateKey) {
    cell.classList.add("today");
  }

  const num = document.createElement("div");
  num.className = "date-num";
  num.textContent = String(dayNum);

  const dotsWrap = document.createElement("div");
  dotsWrap.className = "day-dots";

  const dateTodos = todos.filter((todo) => todo.dueDate === dateKey);
  dateTodos.slice(0, 6).forEach((todo) => {
    const dot = document.createElement("span");
    dot.className = "day-dot";
    if (todo.done) {
      dot.classList.add("dot-done");
    }
    dot.title = todo.title;
    dotsWrap.append(dot);
  });

  cell.append(num, dotsWrap);
  return cell;
}

function toDateKey(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDate(value) {
  const date = new Date(value);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} (${weekdays[date.getDay()]})`;
}

render();
