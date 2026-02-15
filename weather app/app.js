const container = document.querySelector('.main-container');
const searchBtn = document.querySelector('.searchBtn');
const searchBox = document.querySelector('.searchBox input');
const weatherBody = document.querySelector('.weather-body');

const API_KEY = '267ed3945801665ec04b3b434592835c';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/';

searchBtn.addEventListener('click', () => {
    checkWeather(searchBox.value);
});

searchBox.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        checkWeather(searchBox.value);
    }
});

async function checkWeather(city) {
    if (!city) return;

    try {
        const currentRes = await fetch(`${BASE_URL}weather?q=${city}&units=metric&appid=${API_KEY}`);
        const currentData = await currentRes.json();

        if (currentData.cod == '404') {
            alert('City not found! Please check the spelling.');
            return;
        }

        if (currentData.cod != 200) {
            alert(`Error: ${currentData.message}`);
            return;
        }

        const forecastRes = await fetch(`${BASE_URL}forecast?q=${city}&units=metric&appid=${API_KEY}`);
        const forecastData = await forecastRes.json();

        if (forecastData.cod != '200') {
            alert(`Error fetching forecast: ${forecastData.message}`);
            return;
        }

        updateCurrentWeather(currentData);
        updateForecast(forecastData);

    } catch (error) {
        console.error('Error fetching data:', error);
        alert('An error occurred while fetching weather data. Please check your internet connection or API key.');
    }
}

function updateCurrentWeather(data) {
    document.querySelector('.city h3').innerText = data.name;
    const date = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    document.querySelector('.location-date p').innerText = date.toLocaleDateString('en-US', options);
    document.querySelector('.temp-display h1').innerHTML = `${Math.round(data.main.temp)}&deg;C`;
    document.querySelector('.temp-display h2').innerText = data.weather[0].description;

    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    document.querySelector('.weather-icon').src = iconUrl;

    document.querySelectorAll('.spec-info h4')[0].innerText = `${data.main.humidity}%`;
    document.querySelectorAll('.spec-info h4')[1].innerText = `${Math.round(data.wind.speed)} km/h`;
}

function updateForecast(data) {
    const forecastScroll = document.querySelector('.forecast-scroll');
    forecastScroll.innerHTML = '';
    const dailyForecast = data.list.filter(item => item.dt_txt.includes('12:00:00'));

    dailyForecast.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const iconCode = day.weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        const temp = Math.round(day.main.temp);

        const card = `
            <div class="card">
                <p class="day">${dayName}</p>
                <img src="${iconUrl}" alt="weather icon">
                <p class="temp">${temp}&deg;C</p>
            </div>
        `;
        forecastScroll.innerHTML += card;
    });
}
