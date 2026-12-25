// =================================
// ToDoリストのJavaScript
// =================================

// ================================
// HTMLの部品を取得
// ================================

const todoInput = document.getElementById("todoInput");
const addButton = document.getElementById("addButton");
const todoList = document.getElementById("todoList");
const count = document.getElementById("count");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const monthTitle = document.getElementById("monthTitle");
const calendarDays = document.getElementById("calendarDays");
const selectedDateTitle = document.getElementById("selectedDateTitle");

const eventType = document.getElementById("eventType");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");
const addEventButton = document.getElementById("addEventButton");
const eventList = document.getElementById("eventList");

const reminderToggle = document.getElementById("reminderToggle");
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

const today = new Date();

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

let selectedDate = formatDate(today);

let currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);


// ================================
// 保存データを読み込む
// ================================

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let events = JSON.parse(localStorage.getItem("events")) || [];

// 日付が設定されていない古いToDoに日付を追加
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

    currentDate.textContent = now.toLocaleDateString(
        "ja-JP",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long"
        }
    );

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


// ================================
// カウントダウン
// ================================

// 登録した日の23時59分59秒を期限にする
function getDeadline(dateString) {
    const parts = dateString.split("-").map(Number);

    return new Date(
        parts[0],
        parts[1] - 1,
        parts[2],
        23,
        59,
        59
    );
}

function displayCountdown() {
    countdownList.innerHTML = "";

    const now = new Date();

    // 予定を日付順に並べる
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

        if (remaining < 0) {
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
    calendarDays.innerHTML = "";

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    monthTitle.textContent = `${year}年 ${month + 1}月`;

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const todayString = formatDate(new Date());

    // 月の最初の日までの空白
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement("div");
        blank.classList.add("calendar-empty");
        calendarDays.appendChild(blank);
    }

    // 日付を表示
    for (let day = 1; day <= lastDate; day++) {
        const date = new Date(year, month, day);
        const dateString = formatDate(date);

        const dayElement = document.createElement("button");
        dayElement.type = "button";
        dayElement.classList.add("calendar-day");
        dayElement.textContent = day;

        // 今日の日付
        if (dateString === todayString) {
            dayElement.classList.add("today");
        }

        // 選択中の日付
        if (dateString === selectedDate) {
            dayElement.classList.add("selected");
        }

        // ToDoと予定をそれぞれ判定してクラスを付ける
        const hasTodo = todos.some(
            todo => todo.date === dateString
        ) || routines.some(
            routine => isRoutineScheduledOnDate(routine, dateString)
        );

        const hasEvent = events.some(
            event => event.date === dateString
        );

        if (hasTodo) {
            dayElement.classList.add("has-todo");
        }

        if (hasEvent) {
            dayElement.classList.add("has-event");
        }

        // 日付をクリックしたとき
        dayElement.addEventListener("click", () => {
            selectedDate = dateString;

            displayCalendar();
            displayTodos();

        });

        calendarDays.appendChild(dayElement);
    }
}

// 前月・翌月ボタンのクリック処理
prevMonth.addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    displayCalendar();
});

nextMonth.addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    displayCalendar();
});

// ================================
// ToDoの絞り込み設定＆表示
// ================================

let todoFilter = "all"; // "all"（すべて）, "active"（未完了）, "completed"（完了）
const filterButtons = document.querySelectorAll(".filter-button");

function setTodoFilter(nextFilter) {
    todoFilter = nextFilter;

    filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === todoFilter);
    });

    displayTodos();
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        setTodoFilter(button.dataset.filter);
    });
});

function displayTodos() {
    todoList.innerHTML = "";
    syncRoutinesForDate(selectedDate); // ← この1行を追加

    selectedDateTitle.textContent =
        `♡ ${selectedDate.replaceAll("-", "/")} ♡`;

    const selectedTodos = todos.filter(
        todo => todo.date === selectedDate
    );

    // 未完了を上に、完了済みを下に並べる
    const sortedTodos = [...selectedTodos].sort(
        (a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed))
    );

    // 選択中のボタンに合わせて絞り込む
    const filteredTodos = sortedTodos.filter(todo => {
        if (todoFilter === "active") {
            return !todo.completed;
        }
        if (todoFilter === "completed") {
            return todo.completed;
        }
        return true;
    });

    if (filteredTodos.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.classList.add("empty-message");

        if (selectedTodos.length === 0) {
            emptyItem.textContent = "この日のToDoはまだありません ♡";
        } else if (todoFilter === "active") {
            emptyItem.textContent = "未完了のToDoはありません ♡";
        } else {
            emptyItem.textContent = "完了したToDoはまだありません ♡";
        }

        todoList.appendChild(emptyItem);
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement("li");

        if (todo.completed) {
            li.classList.add("completed");
        }

        // チェックボックス
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", () => {
            todo.completed = checkbox.checked;

            saveTodos();
            displayTodos();
            displayCalendar();

            if (todo.completed) {
                const dayTodos = todos.filter(item => item.date === selectedDate);
                const allDone = dayTodos.length > 0 && dayTodos.every(item => item.completed);
                if (allDone) {
                    launchCelebration();
                }
            }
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

            if (todo.routineId) {
                const targetRoutine = routines.find(item => item.id === todo.routineId);
                if (targetRoutine) {
                    if (!Array.isArray(targetRoutine.skippedDates)) {
                        targetRoutine.skippedDates = [];
                    }
                    if (!targetRoutine.skippedDates.includes(todo.date)) {
                        targetRoutine.skippedDates.push(todo.date);
                        saveRoutines();
                    }
                }
            }

            todos = todos.filter(item => item !== todo);

            saveTodos();
            displayTodos();
            displayCalendar();
        });

        li.appendChild(checkbox);
        li.appendChild(text);

        if (todo.routineId) {
            const routineTag = document.createElement("span");
            routineTag.classList.add("routine-tag");
            routineTag.textContent = "ルーティン";
            li.appendChild(routineTag);
        }

        li.appendChild(deleteButton);

        todoList.appendChild(li);
    });

    // 絞り込み中も、その日の全ToDoから件数を数える
    const remaining = selectedTodos.filter(
        todo => !todo.completed
    ).length;
    const completedCount = selectedTodos.length - remaining;

    count.textContent = `残り ${remaining} 件 ♡（完了 ${completedCount} 件）`;

    updateProgress(selectedTodos);
}


// ================================
// ToDo追加
// ================================

function addTodo() {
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

    if (todoFilter === "completed") {
        setTodoFilter("all");
    } else {
        displayTodos();
    }
    displayCalendar();

    // 入力欄にカーソルを戻す
    todoInput.focus();
}

addButton.addEventListener("click", addTodo);

// Enterキーでも追加できる
todoInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTodo();
    }
});

// ================================
// 予定の登録
// ================================

function addEvent() {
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

    // 「やること」は、指定した日付のただのToDoとして追加する
    if (type === "やること") {
        todos.push({
            text: name,
            completed: false,
            date: date
        });

        saveTodos();

        eventName.value = "";

        selectedDate = date;

        const selected = new Date(date + "T12:00:00");

        currentMonth = new Date(
            selected.getFullYear(),
            selected.getMonth(),
            1
        );

        displayCalendar();
        if (todoFilter === "completed") {
            setTodoFilter("all");
        } else {
            displayTodos();
        }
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

addEventButton.addEventListener("click", addEvent);

// 予定の種類に合わせて入力欄の例を切り替える
eventType.addEventListener("change", () => {
    if (eventType.value === "やること") {
        eventName.placeholder = "例：プリント整理、部屋の片付け ♡";
    } else {
        eventName.placeholder = "例：数学の課題提出 ♡";
    }
});

// ================================
// 登録済み予定の表示
// ================================

function displayEvents() {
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

    reminderList.innerHTML = "";

    const tomorrow = getTomorrow();

    // 明日の予定を取得
    const tomorrowEvents = events.filter(
        event => event.date === tomorrow
    );

    // 課題・小テストが明日期限ならマークを表示
    const hasDeadlineTomorrow = tomorrowEvents.some(
        event =>
            event.type === "課題" ||
            event.type === "小テスト"
    );

    reminderMark.textContent =
        hasDeadlineTomorrow ? "●" : "";

    // 明日の予定がない場合
    if (tomorrowEvents.length === 0) {
        reminderList.innerHTML =
            '<p class="empty-message">明日の予定はまだありません ♡</p>';
        return;
    }

    // 明日の予定を表示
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

reminderToggle.addEventListener("click", () => {

    reminderList.classList.toggle("open");

    const isOpen = reminderList.classList.contains("open");

    reminderToggle.setAttribute(
        "aria-expanded",
        isOpen
    );
});


// ================================
// 今日のおみくじ機能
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
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// おみくじの結果を表示
function showOmikuji(fortune) {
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

    const savedData = JSON.parse(
        localStorage.getItem("dailyOmikuji")
    );

    // 今日すでに引いていたら同じ結果を表示
    if (savedData && savedData.date === today) {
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

omikujiButton.addEventListener("click", drawOmikuji);

// ================================
// 繰り返し（ルーティン）登録
// ================================

const routineInput = document.getElementById("routineInput");
const addRoutineButton = document.getElementById("addRoutineButton");
const routineDaysArea = document.getElementById("routineDaysArea");
const routineList = document.getElementById("routineList");
const routineFrequencyRadios = document.querySelectorAll('input[name="routineFrequency"]');

let routines = JSON.parse(localStorage.getItem("routines")) || [];

function saveRoutines() {
    localStorage.setItem("routines", JSON.stringify(routines));
}

function parseDateString(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function isRoutineScheduledOnDate(routine, dateString) {
    if (routine.startDate && dateString < routine.startDate) {
        return false;
    }

    if (Array.isArray(routine.skippedDates) && routine.skippedDates.includes(dateString)) {
        return false;
    }

    if (routine.frequency === "daily") {
        return true;
    }

    if (routine.frequency === "weekly") {
        const dayOfWeek = parseDateString(dateString).getDay();
        return Array.isArray(routine.days) && routine.days.includes(dayOfWeek);
    }

    return false;
}

function syncRoutinesForDate(dateString) {
    let added = false;

    routines.forEach(routine => {
        if (!isRoutineScheduledOnDate(routine, dateString)) {
            return;
        }

        const alreadyExists = todos.some(
            todo => todo.date === dateString && todo.routineId === routine.id
        );

        if (!alreadyExists) {
            todos.push({
                text: routine.text,
                completed: false,
                date: dateString,
                routineId: routine.id
            });
            added = true;
        }
    });

    if (added) {
        saveTodos();
    }
}

function updateRoutineDaysVisibility() {
    if (!routineDaysArea) {
        return;
    }
    const checked = document.querySelector('input[name="routineFrequency"]:checked');
    routineDaysArea.classList.toggle("hidden", !checked || checked.value !== "weekly");
}

function displayRoutines() {
    if (!routineList) {
        return;
    }

    routineList.innerHTML = "";

    if (routines.length === 0) {
        routineList.innerHTML =
            '<p class="empty-message">登録しているルーティンはまだありません ♡</p>';
        return;
    }

    const dayLabels = ["日", "月", "火", "水", "木", "金", "土"];

    routines.forEach(routine => {
        const item = document.createElement("div");
        item.classList.add("routine-item");

        const info = document.createElement("div");
        info.classList.add("routine-item-info");

        const badge = document.createElement("span");
        badge.classList.add("routine-badge");
        badge.textContent = routine.frequency === "daily"
            ? "毎日"
            : `毎週 ${[...routine.days].sort((a, b) => a - b).map(d => dayLabels[d]).join("・")}`;

        const name = document.createElement("strong");
        name.textContent = routine.text;

        info.appendChild(badge);
        info.appendChild(name);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "削除";

        deleteButton.addEventListener("click", () => {
            const todayStr = formatDate(new Date());
            routines = routines.filter(r => r.id !== routine.id);
            todos = todos.filter(
                todo => !(todo.routineId === routine.id && !todo.completed && todo.date >= todayStr)
            );

            saveRoutines();
            saveTodos();
            displayRoutines();
            displayTodos();
            displayCalendar();
        });

        item.appendChild(info);
        item.appendChild(deleteButton);
        routineList.appendChild(item);
    });
}

function addRoutine() {
    if (!routineInput || !routineDaysArea) {
        return;
    }

    const text = routineInput.value.trim();
    if (text === "") {
        alert("ルーティンの名前を入力してね ♡");
        return;
    }

    const checkedRadio = document.querySelector('input[name="routineFrequency"]:checked');
    const frequency = checkedRadio ? checkedRadio.value : "daily";
    const selectedDays = [...routineDaysArea.querySelectorAll('input[type="checkbox"]:checked')]
        .map(input => Number(input.value));

    if (frequency === "weekly" && selectedDays.length === 0) {
        alert("曜日を1つ以上選んでね ♡");
        return;
    }

    routines.push({
        id: Date.now(),
        text: text,
        frequency: frequency,
        days: frequency === "weekly" ? selectedDays : [],
        startDate: formatDate(new Date()),
        skippedDates: []
    });

    saveRoutines();

    routineInput.value = "";
    displayRoutines();
    displayTodos();
    displayCalendar();
    routineInput.focus();
}

routineFrequencyRadios.forEach(radio => {
    radio.addEventListener("change", updateRoutineDaysVisibility);
});

if (addRoutineButton) {
    addRoutineButton.addEventListener("click", addRoutine);
}

if (routineInput) {
    routineInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            addRoutine();
        }
    });
}

updateRoutineDaysVisibility();
displayRoutines();

// ================================
// 昨日のやり残し持ち越し
// ================================

let carryOverMessageTimer = null;

function getYesterdayDateString() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return formatDate(yesterday);
}

function getCarryOverCandidates() {
    const todayStr = formatDate(new Date());
    const yesterdayStr = getYesterdayDateString();

    return todos.filter(todo => {
        if (todo.date !== yesterdayStr || todo.completed) {
            return false;
        }

        if (todo.routineId) {
            // 今日すでに同じルーティンがあれば重複しないよう除外
            const existsToday = todos.some(
                item => item.date === todayStr && item.routineId === todo.routineId
            );
            if (existsToday) {
                return false;
            }

            // 今日が対象日のルーティン（今日お休みにした分を含む）も除外
            if (typeof routines !== "undefined" && typeof isRoutineScheduledOnDate === "function") {
                const targetRoutine = routines.find(r => r.id === todo.routineId);
                if (targetRoutine && isRoutineScheduledOnDate(targetRoutine, todayStr)) {
                    return false;
                }
            }
        }

        return true;
    });
}

function updateCarryOverButton() {
    const carryOverArea = document.getElementById("carryOverArea");
    const carryOverCount = document.getElementById("carryOverCount");

    if (!carryOverArea || !carryOverCount) {
        return;
    }

    const targets = getCarryOverCandidates();
    if (targets.length === 0) {
        carryOverArea.classList.add("hidden");
    } else {
        carryOverCount.textContent = `${targets.length}件`;
        carryOverArea.classList.remove("hidden");
    }
}

function showCarryOverMessage(text) {
    const carryOverMessage = document.getElementById("carryOverMessage");
    if (!carryOverMessage) {
        return;
    }

    carryOverMessage.textContent = text;
    carryOverMessage.classList.add("show");

    if (carryOverMessageTimer) {
        clearTimeout(carryOverMessageTimer);
    }

    carryOverMessageTimer = setTimeout(() => {
        carryOverMessage.classList.remove("show");
        carryOverMessage.textContent = "";
    }, 3500);
}

function carryOverYesterdayTodos() {
    const todayDate = new Date();
    const todayStr = formatDate(todayDate);
    const yesterdayStr = getYesterdayDateString();
    const targets = getCarryOverCandidates();

    if (targets.length === 0) {
        updateCarryOverButton();
        return;
    }

    let routineUpdated = false;

    targets.forEach(todo => {
        // 曜日指定ルーティンなど今日が対象外のものは、通常ToDoとして移動し昨日はお休み扱いにして復活を防ぐ
        if (todo.routineId && typeof routines !== "undefined") {
            const targetRoutine = routines.find(r => r.id === todo.routineId);
            if (targetRoutine) {
                if (!Array.isArray(targetRoutine.skippedDates)) {
                    targetRoutine.skippedDates = [];
                }
                if (!targetRoutine.skippedDates.includes(yesterdayStr)) {
                    targetRoutine.skippedDates.push(yesterdayStr);
                    routineUpdated = true;
                }
            }
            delete todo.routineId;
        }

        todo.date = todayStr;
    });

    saveTodos();
    if (routineUpdated && typeof saveRoutines === "function") {
        saveRoutines();
    }

    selectedDate = todayStr;
    currentMonth = new Date(
        todayDate.getFullYear(),
        todayDate.getMonth(),
        1
    );

    displayCalendar();
    if (todoFilter === "completed") {
        setTodoFilter("all");
    } else {
        displayTodos();
    }

    showCarryOverMessage(`↩ ${targets.length}件のToDoを今日に持ち越したよ ♡`);
}

const carryOverButton = document.getElementById("carryOverButton");
if (carryOverButton) {
    carryOverButton.addEventListener("click", carryOverYesterdayTodos);
}

// ================================
// 最初の表示
// ================================

eventDate.value = selectedDate;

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

// ================================
// 達成率バー更新＆全完了演出
// ================================

function updateProgress(selectedTodos) {
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");
    const progressDetail = document.getElementById("progressDetail");
    const completeMessage = document.getElementById("completeMessage");

    if (!progressBar || !progressText || !progressDetail || !completeMessage) {
        return;
    }

    const total = selectedTodos.length;
    const done = selectedTodos.filter(todo => todo.completed).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    progressBar.style.width = `${percent}%`;
    progressText.textContent = `達成率 ${percent}%`;
    progressDetail.textContent = `${done} / ${total} 完了`;

    if (total > 0 && done === total) {
        progressBar.classList.add("full");
        completeMessage.textContent =
            selectedDate === formatDate(new Date())
                ? "🎀 今日のToDoぜんぶ完了！おつかれさま ♡ 🎀"
                : "🎀 この日のToDoぜんぶ完了！おつかれさま ♡ 🎀";
        completeMessage.classList.add("show");
    } else {
        progressBar.classList.remove("full");
        completeMessage.textContent = "";
        completeMessage.classList.remove("show");
    }

    updateCarryOverButton();
}

function launchCelebration() {
    // すでに演出が出ていたら一度消す
    const existing = document.querySelector(".celebration-layer");
    if (existing) {
        existing.remove();
    }

    const layer = document.createElement("div");
    layer.classList.add("celebration-layer");

    const icons = ["♡", "♥", "✧", "🎀", "🌸", "✨"];
    const colors = ["#e45882", "#fa99b6", "#b80d39", "#ffd76a"];

    for (let i = 0; i < 28; i++) {
        const piece = document.createElement("span");
        piece.classList.add("celebration-piece");
        piece.textContent = icons[Math.floor(Math.random() * icons.length)];
        piece.style.color = colors[Math.floor(Math.random() * colors.length)];
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.fontSize = `${16 + Math.random() * 14}px`;
        piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`);
        piece.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
        piece.style.animationDelay = `${Math.random() * 0.6}s`;

        layer.appendChild(piece);
    }

    document.body.appendChild(layer);

    // 演出が終わったら自動で消す
    setTimeout(() => {
        layer.remove();
    }, 4000);
}
