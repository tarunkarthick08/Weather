
// ===================================
// 1. SELECT HTML ELEMENTS
// ===================================

const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");

const statusText = document.getElementById("status");

const currentCard = document.getElementById("current");
const forecastSection = document.getElementById("forecastSection");
const forecastContainer = document.getElementById("forecast");


// ===================================
// 2. WEATHER CODE INFORMATION
// ===================================

const weatherCodes = {

    0: { label: "Clear Sky", icon: "☀" },

    1: { label: "Mainly Clear", icon: "☀" },

    2: { label: "Partly Cloudy", icon: "◐" },

    3: { label: "Overcast", icon: "☁" },

    45: { label: "Fog", icon: "≋" },

    48: { label: "Depositing Rime Fog", icon: "≋" },

    51: { label: "Light Drizzle", icon: "☂" },

    53: { label: "Moderate Drizzle", icon: "☂" },

    55: { label: "Dense Drizzle", icon: "☂" },

    61: { label: "Slight Rain", icon: "☂" },

    63: { label: "Moderate Rain", icon: "☂" },

    65: { label: "Heavy Rain", icon: "☂" },

    71: { label: "Slight Snow", icon: "❄" },

    73: { label: "Moderate Snow", icon: "❄" },

    75: { label: "Heavy Snow", icon: "❄" },

    80: { label: "Rain Showers", icon: "☂" },

    81: { label: "Moderate Showers", icon: "☂" },

    82: { label: "Heavy Showers", icon: "☂" },

    95: { label: "Thunderstorm", icon: "⚡" },

    96: { label: "Thunderstorm with Hail", icon: "⚡" },

    99: { label: "Heavy Thunderstorm", icon: "⚡" }

};


// ===================================
// 3. GET WEATHER CONDITION
// ===================================

function getCondition(code) {

    return weatherCodes[code] ||
        { label: "Unknown Condition", icon: "?" };

}


// ===================================
// 4. FIND CITY
// ===================================

async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(
            "The city search service is not responding."
        );

    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {

        throw new Error(
            "City not found. Please enter a valid city name."
        );

    }

    const city = data.results[0];

    return {

        name: city.name,

        country: city.country || "",

        lat: city.latitude,

        lon: city.longitude

    };

}


// ===================================
// 5. FETCH WEATHER DATA
// ===================================

async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5" +
        "&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(
            "Could not load the weather forecast."
        );

    }

    return await response.json();

}


// ===================================
// 6. DISPLAY CURRENT WEATHER
// ===================================

function displayCurrent(city, weather) {

    const current = weather.current;

    const condition = getCondition(
        current.weather_code
    );

    document.getElementById("location").textContent =
        city.name + ", " + city.country;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    document.getElementById("condition").textContent =
        condition.label;

    document.getElementById("currentIcon").textContent =
        condition.icon;

    document.getElementById("feels").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    currentCard.hidden = false;

}


// ===================================
// 7. DISPLAY FIVE DAY FORECAST
// ===================================

function displayForecast(weather) {

    forecastContainer.replaceChildren();

    const daily = weather.daily;

    daily.time.forEach(function(date, index) {

        const condition = getCondition(
            daily.weather_code[index]
        );

        const card = document.createElement("article");

        card.className = "forecast-card";


        const day = document.createElement("h3");

        day.textContent = new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric"
        });


        const icon = document.createElement("div");

        icon.className = "forecast-icon";

        icon.textContent = condition.icon;


        const label = document.createElement("p");

        label.className = "forecast-condition";

        label.textContent = condition.label;


        const max = document.createElement("strong");

        max.textContent =
            Math.round(daily.temperature_2m_max[index]) + "°C";


        const min = document.createElement("small");

        min.textContent =
            Math.round(daily.temperature_2m_min[index]) + "°C";


        card.append(day, icon, label, max, min);

        forecastContainer.append(card);

    });

    forecastSection.hidden = false;

}


// ===================================
// 8. DISPLAY STATUS
// ===================================

function showStatus(message, type = "") {

    statusText.textContent = message;

    statusText.className = "status " + type;

}


// ===================================
// 9. SEARCH FORM
// ===================================

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    // EMPTY INPUT VALIDATION

    if (!cityName) {

        showStatus("Please enter a city name.", "error");

        cityInput.focus();

        return;

    }


    // SHOW LOADING

    searchBtn.disabled = true;

    searchBtn.textContent = "Loading...";

    showStatus("Fetching weather information...");

    currentCard.hidden = true;

    forecastSection.hidden = true;


    try {

        // FIND CITY

        const city = await findCity(cityName);


        // GET WEATHER

        const weather = await getWeather(
            city.lat,
            city.lon
        );


        // DISPLAY WEATHER

        displayCurrent(city, weather);

        displayForecast(weather);


        // SAVE LAST SEARCHED CITY

        localStorage.setItem(
            "lastCity",
            city.name
        );


        showStatus(
            "Weather loaded successfully!",
            "success"
        );


    } catch (error) {

        showStatus(error.message, "error");

    } finally {

        searchBtn.disabled = false;

        searchBtn.textContent = "Search";

    }

});


// ===================================
// 10. LOAD LAST SEARCHED CITY
// ===================================

const lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    cityInput.value = lastCity;

    form.requestSubmit();

}
