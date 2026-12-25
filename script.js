
// =================================
// ToDoリストのJavaScript
// =================================


// ================================
// HTMLの部品を取得
// ================================

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const addButton = document.getElementById("addButton");
const todoList = document.getElementById("todoList");
const count = document.getElementById("count");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const monthTitle = document.getElementById("monthTitle");
const calendarDays = document.getElementById("calendarDays");
const selectedDateTitle = document.getElementById("selectedDateTitle");

const eventForm = document.getElementById("eventForm");
const eventType = document.getElementById("eventType");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");
const addEventButton = document.getElementById("addEventButton");
const eventList = document.getElementById("eventList");

const reminderToggle = document.getElementById("reminderToggle");
const reminderContent = document.getElementById("reminderContent");
const reminderList = document.getElementById("reminderList");
const reminderMark = document.getElementById("reminderMark");

const currentDate = document.getElementById("currentDate");
const currentTime = document.getElementById("currentTime");
const countdownList = document.getElementById("countdownList");

const omikujiButton = document.getElementById("omikujiButton");
const omikujiResult = document.getElementById("omikujiResult");


// ================================
// 日付の設定
// ================================

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getTomorrow() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return formatDate(tomorrow);
}

let selectedDate = formatDate(new Date());

let currentMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
);


// ================================
// 保存データの読み込み
// ================================

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

let todos = loadData("todos");
let events = loadData("events");

// 古いToDoに日付がない場合は今日の日付を設定
todos.forEach(todo => {
    if (!todo.date) {
        todo.date = selectedDate;
    }
});

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function saveEvents() {
    localStorage.setItem("events", JSON.stringify(events));
}


// ================================
// 現在時刻の表示
// ================================

function displayClock() {
    const now = new Date();

    if (currentDate) {
        currentDate.textContent = now.toLocaleDateString(
            "ja-JP",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
                weekday: "long"
            }
        );
    }

    if (currentTime) {
        currentTime.textContent = now.toLocaleTimeString(
            "ja-JP",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }
        );
    }
}


// ================================
// カウントダウン
// ================================

// 登録した日の23時59分59秒を期限にする
function getDeadline(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day, 23, 59, 59);
}

function displayCountdown() {
    if (!countdownList) return;

    countdownList.innerHTML = "";

    const now = new Date();

    const sortedEvents = [...events].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    if (sortedEvents.length === 0) {
        countdownList.innerHTML =
            '<p class="empty-message">予定を登録するとカウントダウンが表示されるよ ♡</p>';
        return;
    }

    sortedEvents.forEach(event => {
        const deadline = getDeadline(event.date);
        const remaining = deadline.getTime() - now.getTime();

        const card = document.createElement("div");
        card.classList.add("countdown-card");

        const name = document.createElement("div");
        name.classList.add("countdown-name");

        const label = document.createElement("span");
        label.classList.add("countdown-label");
        label.textContent = event.type;

        name.appendChild(label);
        name.appendChild(document.createTextNode(event.name));

        const date = document.createElement("div");
        date.classList.add("countdown-date");
        date.textContent =
            `📅 期限：${event.date.replaceAll("-", "/")}`;

        const time = document.createElement("div");
        time.classList.add("countdown-time");

        if (remaining <= 0) {
            time.textContent = "期限切れ";
            time.classList.add("countdown-expired");
        } else {
            const totalSeconds = Math.floor(remaining / 1000);

            const days = Math.floor(totalSeconds / 86400);
            const hours = Math.floor((totalSeconds % 86400) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            time.textContent =
                `あと ${days}日 ${hours}時間 ${minutes}分 ${seconds}秒`;

            if (days < 2) {
                card.classList.add("urgent");
            }
        }

        card.appendChild(name);
        card.appendChild(date);
        card.appendChild(time);

        countdownList.appendChild(card);
    });
}


// ================================
// カレンダー表示
// ================================

function displayCalendar() {
    if (!calendarDays || !monthTitle) return;

    calendarDays.innerHTML = "";

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    monthTitle.textContent = `${year}年 ${month + 1}月`;

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    // 月の最初の日までの空白
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement("div");
        calendarDays.appendChild(blank);
    }

    // 日付を表示
    for (let day = 1; day <= lastDate; day++) {
        const date = new Date(year, month, day);
        const dateString = formatDate(date);

        const dayElement = document.createElement("div");

        dayElement.classList.add("calendar-day");
        dayElement.textContent = day;

        // 今日の日付
        if (dateString === formatDate(new Date())) {
            dayElement.classList.add("today");
        }

        // 選択中の日付
        if (dateString === selectedDate) {
            dayElement.classList.add("selected");
        }

        // ToDoや予定がある日
        const hasTodo = todos.some(
            todo => todo.date === dateString
        );

        const hasEvent = events.some(
            event => event.date === dateString
        );

        if (hasTodo || hasEvent) {
            dayElement.classList.add("has-todo");
        }

        // 日付をクリックしたとき
        dayElement.addEventListener("click", () => {
            selectedDate = dateString;

            displayCalendar();
            displayTodos();

            if (eventDate) {
                eventDate.value = selectedDate;
            }
        });

        calendarDays.appendChild(dayElement);
    }
}


// ================================
// カレンダーの月移動
// ================================

if (prevMonth) {
    prevMonth.addEventListener("click", () => {
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        displayCalendar();
    });
}

if (nextMonth) {
    nextMonth.addEventListener("click", () => {
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        displayCalendar();
    });
}


// ================================
// ToDo表示
// ================================

function displayTodos() {
    if (!todoList) return;

    todoList.innerHTML = "";

    if (selectedDateTitle) {
        selectedDateTitle.textContent =
            `♡ ${selectedDate.replaceAll("-", "/")} ♡`;
    }

    const selectedTodos = todos.filter(
        todo => todo.date === selectedDate
    );

    selectedTodos.forEach(todo => {
        const li = document.createElement("li");

        if (todo.completed) {
            li.classList.add("completed");
        }

        // チェックボックス
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(todo.completed);

        checkbox.addEventListener("change", () => {
            todo.completed = checkbox.checked;

            saveTodos();
            displayTodos();
            displayCalendar();
        });

        // ToDoの文字
        const text = document.createElement("span");
        text.classList.add("todo-text");
        text.textContent = todo.text;

        // 削除ボタン
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";
        deleteButton.classList.add("delete-button");

        deleteButton.addEventListener("click", () => {
            todos = todos.filter(item => item !== todo);

            saveTodos();
            displayTodos();
            displayCalendar();
        });

        li.appendChild(checkbox);
        li.appendChild(text);
        li.appendChild(deleteButton);

        todoList.appendChild(li);
    });

    // 残りのToDo数
    const remaining = selectedTodos.filter(
        todo => !todo.completed
    ).length;

    if (count) {
        count.textContent = `残り ${remaining} 件 ♡`;
    }
}


// ================================
// ToDo追加
// ================================

function addTodo(event) {
    if (event) event.preventDefault();

    const text = todoInput.value.trim();

    if (text === "") {
        alert("やることを入力してね ♡");
        return;
    }

    todos.push({
        text: text,
        completed: false,
        date: selectedDate
    });

    saveTodos();

    todoInput.value = "";

    displayTodos();
    displayCalendar();

    todoInput.focus();
}

// フォームがある場合
if (todoForm) {
    todoForm.addEventListener("submit", addTodo);
} else if (addButton) {
    addButton.addEventListener("click", addTodo);

    todoInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            addTodo(event);
        }
    });
}


// ================================
// 予定の登録
// ================================

function addEvent(event) {
    if (event) event.preventDefault();

    const name = eventName.value.trim();
    const date = eventDate.value;
    const type = eventType.value;

    if (name === "") {
        alert("予定の名前を入力してね ♡");
        return;
    }

    if (date === "") {
        alert("日付を選択してね ♡");
        return;
    }

    const newEvent = {
        id: Date.now(),
        type: type,
        name: name,
        date: date
    };

    events.push(newEvent);

    saveEvents();

    eventName.value = "";
    selectedDate = date;

    const selected = new Date(date + "T12:00:00");

    currentMonth = new Date(
        selected.getFullYear(),
        selected.getMonth(),
        1
    );

    displayCalendar();
    displayTodos();
    displayEvents();
    displayReminders();
    displayCountdown();
}

// フォームがある場合
if (eventForm) {
    eventForm.addEventListener("submit", addEvent);
} else if (addEventButton) {
    addEventButton.addEventListener("click", addEvent);
}


// ================================
// 登録済み予定の表示
// ================================

function displayEvents() {
    if (!eventList) return;

    eventList.innerHTML = "";

    const sortedEvents = [...events].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    if (sortedEvents.length === 0) {
        eventList.innerHTML =
            '<p class="empty-message">登録した予定はまだありません ♡</p>';
        return;
    }

    sortedEvents.forEach(event => {
        const li = document.createElement("div");
        li.classList.add("event-list-item");

        const info = document.createElement("div");
        info.classList.add("event-info");

        const type = document.createElement("span");
        type.classList.add("event-type");
        type.textContent = event.type;

        const name = document.createElement("strong");
        name.textContent = event.name;

        const date = document.createElement("small");
        date.textContent =
            `📅 ${event.date.replaceAll("-", "/")}`;

        info.appendChild(type);
        info.appendChild(name);
        info.appendChild(date);

        // 削除ボタン
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";
        deleteButton.classList.add("delete-button");

        deleteButton.addEventListener("click", () => {
            events = events.filter(
                item => item.id !== event.id
            );

            saveEvents();

            displayEvents();
            displayReminders();
            displayCalendar();
            displayCountdown();
        });

        li.appendChild(info);
        li.appendChild(deleteButton);

        eventList.appendChild(li);
    });
}


// ================================
// 明日の予定のお知らせ
// ================================

function displayReminders() {
    if (!reminderList) return;

    reminderList.innerHTML = "";

    const tomorrow = getTomorrow();

    const tomorrowEvents = events.filter(
        event => event.date === tomorrow
    );

    // 課題・小テストが明日期限ならマークを表示
    const hasDeadlineTomorrow = tomorrowEvents.some(
        event =>
            event.type === "課題" ||
            event.type === "小テスト"
    );

    if (reminderMark) {
        reminderMark.textContent =
            hasDeadlineTomorrow ? "●" : "";
    }

    // 明日の予定がない場合
    if (tomorrowEvents.length === 0) {
        reminderList.innerHTML =
            '<p class="empty-message">明日の予定はまだありません ♡</p>';
        return;
    }

    tomorrowEvents.forEach(event => {
        const reminder = document.createElement("div");
        reminder.classList.add("reminder-item");

        let emoji = "💗";

        if (event.type === "課題") {
            emoji = "📚";
        } else if (event.type === "小テスト") {
            emoji = "✏️";
        } else if (event.type === "記念日") {
            emoji = "🎂";
        }

        const title = document.createElement("strong");
        title.textContent = `${emoji} 明日は${event.name}！`;

        const type = document.createElement("div");
        type.textContent = `予定の種類：${event.type}`;

        reminder.appendChild(title);
        reminder.appendChild(type);

        reminderList.appendChild(reminder);
    });
}


// ================================
// 明日の予定ボタンの開閉
// ================================

if (reminderToggle && reminderList) {
    reminderToggle.addEventListener("click", () => {
        reminderList.classList.toggle("open");

        const isOpen = reminderList.classList.contains("open");

        reminderToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });
}


// ================================
// 今日のおみくじ
// ================================

const fortunes = [
    {
        name: "大吉 ♡",
        icon: "🌸",
        message: "最高の運勢！新しいことに挑戦すると良い日になりそう。",
        item: "ピンク色の小物"
    },
    {
        name: "中吉 ♡",
        icon: "🎀",
        message: "努力が実を結ぶ予感。コツコツ進めてみよう！",
        item: "お気に入りのペン"
    },
    {
        name: "小吉 ♡",
        icon: "🍓",
        message: "小さな幸せが見つかる日。周りをよく見てみてね。",
        item: "甘いお菓子"
    },
    {
        name: "吉 ♡",
        icon: "💗",
        message: "人との会話を大切にすると、楽しいことがありそう！",
        item: "ハンカチ"
    },
    {
        name: "末吉 ♡",
        icon: "🧸",
        message: "焦らず自分のペースで進もう。明日はもっと良い日になるかも。",
        item: "お気に入りの音楽"
    },
    {
        name: "中吉 ♡",
        icon: "✨",
        message: "いつもと違うことを試すと、新しい発見があるかも！",
        item: "キーホルダー"
    }
];

function getTodayDate() {
    return formatDate(new Date());
}

// おみくじの結果を表示
function showOmikuji(fortune) {
    if (!omikujiResult || !fortune) return;

    omikujiResult.innerHTML = `
        <p>今日のあなたの運勢は……</p>
        <span>${fortune.icon} ${fortune.name}</span>
        <p class="fortune-message">${fortune.message}</p>
        <p class="fortune-message">
            🎁 ラッキーアイテム：${fortune.item}
        </p>
    `;
}

// おみくじを引く
function drawOmikuji() {
    const today = getTodayDate();

    let savedData = null;

    try {
        savedData = JSON.parse(
            localStorage.getItem("dailyOmikuji")
        );
    } catch {
        savedData = null;
    }

    // 今日すでに引いていたら同じ結果を表示
    if (
        savedData &&
        savedData.date === today &&
        savedData.fortune
    ) {
        showOmikuji(savedData.fortune);
        return;
    }

    // 新しいおみくじを選ぶ
    const randomIndex = Math.floor(
        Math.random() * fortunes.length
    );

    const selectedFortune = fortunes[randomIndex];

    // 今日の結果を保存
    localStorage.setItem(
        "dailyOmikuji",
        JSON.stringify({
            date: today,
            fortune: selectedFortune
        })
    );

    showOmikuji(selectedFortune);
}

if (omikujiButton) {
    omikujiButton.addEventListener("click", drawOmikuji);
}


// ================================
// 最初の表示
// ================================

if (eventDate) {
    eventDate.value = selectedDate;
}

displayClock();
displayCountdown();
displayCalendar();
displayTodos();
displayEvents();
displayReminders();

// 1秒ごとに時計とカウントダウンを更新
setInterval(() => {
    displayClock();
    displayCountdown();
}, 1000);
