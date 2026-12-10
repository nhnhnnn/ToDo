
// ToDoの追加・完了・削除
// カレンダー表示
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dueDateInput = document.getElementById('todo-due-date');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// カレンダーの部品
const calendarTitle = document.getElementById('calendar-title');
const calendarGrid = document.getElementById('calendar-grid');
const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');

// 表示する月を設定する
const now = new Date();

let displayedMonth = new Date(
  now.getFullYear(),
  now.getMonth(),
  1
);

let todos = loadTodos();

render();

// 前月ボタン
prevMonthButton.addEventListener('click', () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() - 1,
    1
  );

  renderCalendar();
});

// 次月ボタン
nextMonthButton.addEventListener('click', () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() + 1,
    1
  );

  renderCalendar();
});

// ToDoを追加する
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const dueDate = dueDateInput.value;

  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    dueDate: dueDate,
    completed: false
  });

  input.value = '';
  dueDateInput.value = '';

  saveAndRender();

  input.focus();
});

// 保存されたToDoを読み込む
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];

  } catch {
    return [];
  }
}

// ToDoを保存して画面を更新する
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// 日付を YYYY-MM-DD の形にする
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// 締切までの日数を計算する
function getRemainingDays(dueDate) {
  const today = new Date();

  const todayTime = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const dateParts = dueDate.split('-');

  const deadlineTime = Date.UTC(
    Number(dateParts[0]),
    Number(dateParts[1]) - 1,
    Number(dateParts[2])
  );

  const difference = deadlineTime - todayTime;

  return Math.round(
    difference / (1000 * 60 * 60 * 24)
  );
}

// 画面全体を更新する
function render() {
  renderTodoList();
  renderCalendar();
}

// ToDo一覧を表示する
function renderTodoList() {
  list.replaceChildren();

  // 締切日が近い順に並び替える
  const sortedTodos = [...todos].sort((a, b) => {

    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;

    return a.dueDate.localeCompare(b.dueDate);
  });

  for (const todo of sortedTodos) {
    const item = document.createElement('li');

    item.className =
      'todo-item' + (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    // ToDoの内容
    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    item.append(check, text);

    // 締切日の表示
    if (todo.dueDate) {
      const deadline = document.createElement('span');

      deadline.className = 'todo-deadline';

      const dateParts = todo.dueDate.split('-');

      const year = dateParts[0];
      const month = Number(dateParts[1]);
      const day = Number(dateParts[2]);

      deadline.textContent =
        `（締切：${year}年${month}月${day}日）`;

      item.append(deadline);

      // 残り日数の表示
      const remaining = document.createElement('span');

      remaining.className = 'remaining-days';

      const days = getRemainingDays(todo.dueDate);

      if (days > 0) {
        remaining.textContent = `あと${days}日`;
        remaining.classList.add('not-overdue');

      } else if (days === 0) {
        remaining.textContent = '今日まで！';
        remaining.classList.add('due-today');

      } else {
        remaining.textContent =
          `期限切れ（${Math.abs(days)}日経過）`;

        remaining.classList.add('overdue');
      }

      item.append(remaining);
    }

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    item.append(deleteButton);

    list.append(item);
  }

  // ToDoがない場合のメッセージ
  emptyMessage.hidden = todos.length > 0;
}

// カレンダーを表示する
function renderCalendar() {
  calendarGrid.replaceChildren();

  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  // カレンダーの年月を表示する
  calendarTitle.textContent =
    `${year}年${month + 1}月`;

  // その月の1日の曜日を取得する
  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  // その月の日数を取得する
  const lastDate = new Date(
    year,
    month + 1,
    0
  ).getDate();

  // 今日の日付
  const todayKey = getDateKey(new Date());

  // 最初の空白マスを追加する
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');

    emptyCell.className = 'calendar-empty';

    calendarGrid.append(emptyCell);
  }

  // 1日から月末まで表示する
  for (let day = 1; day <= lastDate; day++) {

    const cell = document.createElement('div');

    cell.className = 'calendar-day';

    // 日付を取得する
    const dateKey = getDateKey(
      new Date(year, month, day)
    );

    // 今日なら赤い枠を付ける
    if (dateKey === todayKey) {
      cell.classList.add('today');
    }

    // 日付の数字を表示する
    const dayNumber = document.createElement('div');

    dayNumber.className = 'calendar-day-number';
    dayNumber.textContent = day;

    cell.append(dayNumber);

    // その日に締切があるToDoを探す
    const dayTodos = todos.filter(
      todo => todo.dueDate === dateKey
    );

    // 締切のあるToDoを表示する
    for (const todo of dayTodos) {

      const event = document.createElement('div');

      event.className = 'calendar-event';

      // 完了済みなら見た目を変更する
      if (todo.completed) {
        event.classList.add('completed');
      }

      event.textContent = todo.text;

      // マウスを乗せると全文を確認できる
      event.title = todo.text;

      cell.append(event);
    }

    calendarGrid.append(cell);
  }

  // 最後の空白マスを追加して7列にそろえる
  while (calendarGrid.children.length % 7 !== 0) {
    const emptyCell = document.createElement('div');

    emptyCell.className = 'calendar-empty';

    calendarGrid.append(emptyCell);
  }
}
