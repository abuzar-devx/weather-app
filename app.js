const btn = document.getElementById("search-btn");
const input = document.getElementById("city-input");
const weatherBox = document.getElementById("weather-box");
const lctnBtn = document.getElementById("user-location-btn")

btn.addEventListener("click", getWeather);

input.value = localStorage.getItem("lastCity") || "";

let lastCity = localStorage.getItem("lastCity");
if (lastCity) {
    fetchWeather(`https://api.openweathermap.org/data/2.5/weather?q=${lastCity}&appid=7791f44398d4f6fb3d3b676ea13552f3&units=metric`);
}

input.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        btn.click();
    }
});

async function fetchWeather(url) {
    try {
        btn.disabled = true;
        lctnBtn.disabled = true;
        weatherBox.innerHTML = "Loading...";

        let res = await fetch(url);
        let data = await res.json();
        if (!res.ok) {
            throw new Error("API error");
        }

        showWeather(data);
    } catch {
        weatherBox.innerHTML = "City not found";
    } finally {
        btn.disabled = false;
        lctnBtn.disabled = false;
    }
}

async function getWeather() {
    let city = input.value.trim();
    if (city === "") return;
    
    let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=7791f44398d4f6fb3d3b676ea13552f3&units=metric`;
    fetchWeather(url);
    localStorage.setItem("lastCity", city);
}

function showWeather(data) {
    if (data.cod !== 200) {
        weatherBox.innerHTML = "City not found";
        return;
    }
    let condition = data.weather[0].main;

    if (condition === "Clouds") {
        document.body.style.background = "#7f8c8d";
    } else if (condition === "Clear") {
        document.body.style.background = "#f39c12";
    } else if (condition === "Rain") {
        document.body.style.background = "#34495e";
    }

    weatherBox.innerHTML = `
        <h2>${data.name}, ${data.sys.country}</h2>
        <h2>🌡 Temp: ${data.main.temp}°C</h2>
        <p>☁ Weather: ${data.weather[0].main}</p>
        <p>💧 Humidity: ${data.main.humidity}%</p>
        <img src='https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png'>
    `;
}

function getCurrentLocationWeather() {
    navigator.geolocation.getCurrentPosition(success, error);
}

async function success(position) {
    let lat = position.coords.latitude;
    let lon = position.coords.longitude;

    let url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=7791f44398d4f6fb3d3b676ea13552f3&units=metric`;
    fetchWeather(url);
}

function error() {
    weatherBox.innerHTML = `
        Location denied ❌<br>
        Please enable location from browser settings<br>
        Or search city manually.
    `;
}

lctnBtn.addEventListener("click", getCurrentLocationWeather);