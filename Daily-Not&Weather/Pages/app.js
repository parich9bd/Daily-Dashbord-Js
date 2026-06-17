const themeToggleBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const dateElement = document.getElementById("today-date");
const clockElement = document.getElementById("today-clock");
const temperatureElement = document.getElementById("temperature");
const weatherElement = document.getElementById("weather-status");
const weatherIconElement = document.getElementById("weather-icon");
const usdratesElement = document.getElementById("usd-rates");
const usdgrowthElement = document.getElementById("usd-growth");
const listNewsElement = document.getElementById("list-news");
const refreshNewdsElement = document.getElementById("refresh-butt");
const addTodosElement = document.getElementById("addTodos");
const addTaskList = document.getElementById("add-task");
const tasksContainer = document.getElementById("tasks-container");

const themeHandler = () => {
  document.body.classList.toggle("dark-theme");

  const isDark = document.body.classList.contains("dark-theme");

  if (isDark) {
    themeIcon.src = "../Images/moon.png";
  } else {
    themeIcon.src = "../Images/sun.png";
  }

  localStorage.setItem("theme", isDark ? "dark" : "light");
};

themeToggleBtn.addEventListener("click", themeHandler);

const applyStoredTheme = () => {
  const storedTheme = localStorage.getItem("theme");

  if (storedTheme === "dark") {
    document.body.classList.add("dark-theme");
    themeIcon.src = "../Images/moon.png";
  }
};

applyStoredTheme();

const today = new Date();
const options = { weekday: "long", day: "numeric", month: "long" };
dateElement.textContent = today.toLocaleDateString("en-US", options);
function updateClock() {
  const now = new Date();
  clockElement.textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
  });
}

updateClock();
setInterval(updateClock, 1000);
//==

const weatherCodes = {
  0: "clear",
  1: "partly clear",
  2: "partly cloudy",
  3: "cloudy",
  61: "rainy",
  71: "snowy",
  95: "thunderbolt",
};

const weatherIcons = {
  0: "https://cdn-icons-png.flaticon.com/512/6974/6974833.png", // clear
  1: "https://cdn-icons-png.flaticon.com/512/1163/1163624.png", // partly clear
  2: "https://cdn-icons-png.flaticon.com/512/414/414927.png", // partly cloudy
  3: "https://cdn-icons-png.flaticon.com/512/414/414825.png", // cloudy
  61: "https://cdn-icons-png.flaticon.com/512/3351/3351979.png", // rain
  71: "https://cdn-icons-png.flaticon.com/512/642/642102.png", // snow
  95: "https://cdn-icons-png.flaticon.com/512/1146/1146860.png", // thunder
};

async function getWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=53.55&longitude=9.99&current_weather=true",
    );
    const data = await response.json();

    const temp = data.current_weather.temperature;
    const current_weather_units = data.current_weather_units.temperature;

    const temperature = `${temp} ${current_weather_units}`;
    const current_weather = data.current_weather.weathercode;

    const weatherStatus = weatherCodes[current_weather] || "unknown";

    temperatureElement.textContent = temperature;
    weatherElement.textContent = weatherStatus;

    const iconUrl = weatherIcons[current_weather] || "";
    weatherIconElement.src = iconUrl;
  } catch (error) {
    console.error("failed try it later!", error);
  }
}

getWeather();

async function getDollar() {
  try {
    const todayRes = await fetch(
      "https://api.frankfurter.dev/v2/rates?base=USD",
    );
    const todayData = await todayRes.json();

    const todayEUR = todayData[0].rate;
    usdratesElement.textContent = todayEUR;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const dateStr = yesterday.toISOString().split("T")[0];

    const yesterdayRes = await fetch(
      `https://api.frankfurter.dev/v2/rates?date=${dateStr}&base=USD`,
    );
    const yesterdayData = await yesterdayRes.json();

    const yesterdayEUR = yesterdayData[0].rate;

    const diff = todayEUR - yesterdayEUR;
    const percent = (diff / yesterdayEUR) * 100;

    const isPositive = percent >= 0;

    usdgrowthElement.textContent = `${isPositive ? "+" : ""}${percent.toFixed(2)}% today`;

    usdgrowthElement.style.color = isPositive ? "green" : "red";
  } catch (error) {
    console.error("failed try it later!", error);
  }
}

getDollar();

//===

async function getHmburgNews() {
  try {
    const response = await fetch(
      "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.theguardian.com%2Finternational%2Frss",
    );

    const data = await response.json();

    const shuffled = data.items.sort(() => Math.random() - 0.5);

    const newsHTML = shuffled
      .slice(0, 2)
      .map(
        (item) => `<li><a href="${item.link}" target="_blank">
         ${item.title}</a></li>`,
      )
      .join("");

    listNewsElement.innerHTML = newsHTML;
  } catch (error) {
    console.error(error);
  }
}

getHmburgNews();

refreshNewdsElement.addEventListener("click", () => {
  getHmburgNews();
});

//==

addTaskList.addEventListener("click", addHandler);

function addHandler() {
  const taskText = addTodosElement.value.trim();

  if (!taskText) return;

  const taskRow = document.createElement("div");

  taskRow.classList.add("task-row");

  taskRow.innerHTML = `
      <input type="checkbox" class="task-check">
      <p>${taskText}</p>
  `;

  tasksContainer.append(taskRow);

  addTodosElement.value = "";

  updateCounter();
}

tasksContainer.addEventListener("change", (e) => {
  if (e.target.classList.contains("task-check")) {
    const taskText = e.target.nextElementSibling;

    taskText.style.textDecoration = e.target.checked ? "line-through" : "none";

    updateCounter();
  }
});

const taskCounter = document.getElementById("task-counter");

function updateCounter() {
  const allTasks = document.querySelectorAll(".task-check").length;

  const completedTasks = document.querySelectorAll(
    ".task-check:checked",
  ).length;

  taskCounter.textContent = `${completedTasks}/${allTasks}`;
}
