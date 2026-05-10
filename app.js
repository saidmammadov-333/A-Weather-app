const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');
const dropdown = document.getElementById('dropdown');
const weatherDisplay = document.getElementById('weatherDisplay');
const loadingState = document.getElementById('loadingState');
const apiError = document.getElementById('apiError');
const noResultState = document.getElementById('noResultState');
const retryBtn = document.getElementById('retryBtn');

let currentWeatherData = null;
let units = 'metric';
let citiesCache = ['Berlin, Germany','London, UK','Paris, France','Tokyo, Japan','New York, USA','Sydney, Australia','Mumbai, India','Cairo, Egypt'];
let searchTimeout = null;

searchInput.addEventListener('focus', (e) => handleInput(e.target.value));
searchInput.addEventListener('input', (e) => handleInput(e.target.value));
searchClear.addEventListener('click', clearSearch);
retryBtn.addEventListener('click', () => fetchWeather('Berlin, Germany'));

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrapper')) dropdown.classList.remove('active');
});

function handleInput(val) {
  if (val.trim() === '') {
    hideDropdown();
    searchClear.classList.remove('visible');
    noResultState.style.display = 'none';
    return;
  }
  searchClear.classList.add('visible');
  clearTimeout(searchTimeout);
  dropdown.innerHTML = '<div class="dropdown-loading"><span class="spinner-sm"></span>Searching...</div>';
  dropdown.classList.add('active');
  searchTimeout = setTimeout(() => searchCities(val.trim()), 300);
}

function searchCities(query) {
  const filtered = citiesCache.filter(city => city.toLowerCase().includes(query.toLowerCase()));
  dropdown.innerHTML = '';
  if (filtered.length === 0) {
    dropdown.innerHTML = '<div class="dropdown-no-results">No results found</div>';
    noResultState.style.display = 'none';
  } else {
    filtered.forEach(city => {
      const item = document.createElement('div');
      item.className = 'dropdown-item';
      item.textContent = city;
      item.addEventListener('click', () => selectCity(city));
      dropdown.appendChild(item);
    });
    noResultState.style.display = 'none';
  }
}

function selectCity(city) {
  searchInput.value = city;
  hideDropdown();
  searchClear.classList.add('visible');
  fetchWeather(city);
}

function clearSearch() {
  searchInput.value = '';
  hideDropdown();
  searchClear.classList.remove('visible');
  noResultState.style.display = 'none';
  searchInput.focus();
}

function hideDropdown() {
  dropdown.classList.remove('active');
  dropdown.innerHTML = '';
}

function fetchWeather(city) {
  hideDropdown();
  showLoading();
  apiError.style.display = 'none';
  noResultState.style.display = 'none';
  setTimeout(() => {
    if (Math.random() < 0.1) {
      showError();
      return;
    }
    const today = new Date();
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const dateStr = `${dayNames[today.getDay()]}, ${today.toLocaleString('default', { month:'short' })} ${today.getDate()}, ${today.getFullYear()}`;
    let temp, feelsLike, wind, precip;
    if (units === 'metric') {
      temp = Math.floor(Math.random() * 15) + 12;
      feelsLike = temp - 2;
      wind = Math.floor(Math.random() * 20) + 5;
      precip = Math.floor(Math.random() * 5);
    } else {
      temp = Math.floor(Math.random() * 15) + 55;
      feelsLike = temp - 4;
      wind = Math.floor(Math.random() * 15) + 3;
      precip = Math.floor(Math.random() * 3);
    }
    currentWeatherData = { city, dateStr, temp, feelsLike, humidity: Math.floor(Math.random()*40)+30, wind, precip };
    updateWeatherDisplay(currentWeatherData);
    generateDailyForecast();
    generateHourlyForecast();
  }, 800);
}

function showLoading() {
  weatherDisplay.style.display = 'none';
  loadingState.style.display = 'block';
  apiError.style.display = 'none';
  noResultState.style.display = 'none';
}

function showError() {
  weatherDisplay.style.display = 'none';
  loadingState.style.display = 'none';
  apiError.style.display = 'block';
  noResultState.style.display = 'none';
}

function updateWeatherDisplay(data) {
  weatherDisplay.style.display = 'block';
  loadingState.style.display = 'none';
  document.getElementById('cityName').textContent = data.city;
  document.getElementById('dateText').textContent = data.dateStr;
  document.getElementById('tempMain').textContent = `${data.temp}°`;
  document.getElementById('feelsLike').textContent = `${data.feelsLike}°`;
  document.getElementById('humidity').textContent = `${data.humidity}%`;
  if (units === 'metric') {
    document.getElementById('windSpeed').textContent = `${data.wind} km/h`;
    document.getElementById('precipitation').textContent = `${data.precip} mm`;
  } else {
    document.getElementById('windSpeed').textContent = `${data.wind} mph`;
    document.getElementById('precipitation').textContent = `${data.precip} in`;
  }
}

function generateDailyForecast() {
  const days = ['Tue','Wed','Thu','Fri','Sat','Sun','Mon'];
  const container = document.getElementById('dailyList');
  container.innerHTML = '';
  const baseTemp = currentWeatherData ? currentWeatherData.temp : 20;
  days.forEach((day, i) => {
    const tempVariation = Math.floor(Math.random() * 6) - 2;
    const temp = baseTemp + tempVariation;
    const div = document.createElement('div');
    div.className = 'daily-item';
    div.innerHTML = `<div class="daily-day">${day}</div><div class="daily-temp">${temp}°</div>`;
    container.appendChild(div);
  });
}

function generateHourlyForecast() {
  const times = ['3 PM','4 PM','5 PM','6 PM','7 PM','8 PM','9 PM','10 PM'];
  const container = document.getElementById('hourlyList');
  container.innerHTML = '';
  const baseTemp = currentWeatherData ? currentWeatherData.temp : 20;
  times.forEach((time, i) => {
    const tempDrop = Math.floor(i * 0.6);
    const temp = baseTemp - tempDrop;
    const div = document.createElement('div');
    div.className = 'hourly-item';
    div.innerHTML = `<div class="hourly-time">${time}</div><div class="hourly-temp">${temp}°</div>`;
    container.appendChild(div);
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { hideDropdown(); searchInput.blur(); }
});

fetchWeather('Berlin, Germany');