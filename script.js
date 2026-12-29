
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const forecast = document.getElementById("forecast");

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        weatherResult.innerHTML = "<h2>Please enter a city name!</h2>";
        return;
    }

    weatherResult.innerHTML = "<h2>Loading weather...</h2>";
    forecast.innerHTML = "";

    try {
        // Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const place = geoData.results[0];

        // Get live weather
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const data = await weatherResponse.json();
        const current = data.current;
        const daily = data.daily;

        weatherResult.innerHTML = `
            <h2>${place.name}, ${place.country}</h2>
            <h1>${current.temperature_2m}°C</h1>
            <p>Feels Like: ${current.apparent_temperature}°C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
        `;

        forecast.innerHTML = "<h3>5-Day Forecast</h3>";

        for (let i = 0; i < daily.time.length; i++) {
            forecast.innerHTML += `
                <div class="forecast-card">
                    <p>${daily.time[i]}</p>
                    <p>☀️</p>
                    <p>${daily.temperature_2m_max[i]}°C</p>
                    <p>${daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }

    } catch (error) {
        weatherResult.innerHTML = `<h2>${error.message}</h2>`;
    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
