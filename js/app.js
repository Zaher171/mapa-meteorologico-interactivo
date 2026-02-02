// Configuración de la aplicación
const CONFIG = {
    // API Key de OpenWeatherMap
    // El usuario puede ingresarla en la UI o usar esta por defecto para pruebas
    DEFAULT_API_KEY: '537593df317c1c12337bb03247fa79e5',
    DEFAULT_LAT: 40.4168, // Madrid
    DEFAULT_LNG: -3.7038,
    DEFAULT_ZOOM: 6
};

// Estado de la aplicación
let state = {
    apiKey: CONFIG.DEFAULT_API_KEY, // Clave API actual
    map: null,           // Instancia del mapa Leaflet
    marker: null,        // Marcador actual en el mapa
    chart: null,         // Instancia de gráfica de temperatura
    chartMetric: null,   // Instancia de gráfica secundaria
    latestForecast: null // Almacena los últimos datos de predicción para rehacer gráficas
};

// Referencias a elementos del DOM
const elements = {
    apiKeyInput: document.getElementById('api-key'),
    mapContainer: document.getElementById('map'),
    cityDisplay: document.getElementById('city-name'),
    coordsDisplay: document.getElementById('coordinates'),
    tempDisplay: document.getElementById('temp'),
    humidityDisplay: document.getElementById('humidity'),
    pressureDisplay: document.getElementById('pressure'),
    windDisplay: document.getElementById('wind'),
    metricSelect: document.getElementById('metricSelect')
};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
    initMap();

    // Listener para el input de API Key
    if (elements.apiKeyInput) {
        elements.apiKeyInput.addEventListener('change', (e) => {
            state.apiKey = e.target.value;
            console.log('API Key actualizada');
        });
    }

    // Listener para el selector de métrica (gráfica secundaria)
    if (elements.metricSelect) {
        elements.metricSelect.addEventListener('change', () => {
            updateMetricChart();
        });
    }
});

// Inicializar Mapa
function initMap() {
    // Crear mapa con vista por defecto
    state.map = L.map('map').setView([CONFIG.DEFAULT_LAT, CONFIG.DEFAULT_LNG], CONFIG.DEFAULT_ZOOM);

    // Añadir capa de tiles (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(state.map);

    // Añadir evento de clic al mapa
    state.map.on('click', onMapClick);

    // Intentar obtener ubicación del usuario
    getUserLocation();
}

// Obtener Ubicación del Usuario
function getUserLocation() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                console.log(`Ubicación de usuario encontrada: ${latitude}, ${longitude}`);

                // Actualizar vista del mapa
                state.map.setView([latitude, longitude], 13);

                // Añadir marcador y actualizar UI
                updateMarker(latitude, longitude);
                updateUI(latitude, longitude);

                // Disparar lógica de cambio de ubicación (fetch datos)
                handleLocationChange(latitude, longitude);
            },
            (error) => {
                console.warn(`Error de geolocalización (${error.code}): ${error.message}`);
                // Si falla, se usa la ubicación por defecto (Madrid) ya establecida en initMap
                updateMarker(CONFIG.DEFAULT_LAT, CONFIG.DEFAULT_LNG);
                updateUI(CONFIG.DEFAULT_LAT, CONFIG.DEFAULT_LNG);
            }
        );
    } else {
        console.warn("Geolocalización no soportada por este navegador.");
        updateMarker(CONFIG.DEFAULT_LAT, CONFIG.DEFAULT_LNG);
        updateUI(CONFIG.DEFAULT_LAT, CONFIG.DEFAULT_LNG);
    }
}

// Manejar clic en el mapa
function onMapClick(e) {
    const { lat, lng } = e.latlng;

    updateMarker(lat, lng);
    updateUI(lat, lng);
    handleLocationChange(lat, lng);
}

// Helpers para elementos UI adicionales
const ui = {
    ...elements,
    icon: document.getElementById('weather-icon'),
    desc: document.getElementById('weather-desc'),
    minMax: document.getElementById('temp-min-max')
};

// Actualizar posición del marcador
function updateMarker(lat, lng) {
    if (state.marker) {
        state.marker.setLatLng([lat, lng]);
    } else {
        state.marker = L.marker([lat, lng]).addTo(state.map);
    }
}

// Lógica al cambiar de ubicación
let lastLat = null;
let lastLng = null;

function handleLocationChange(lat, lng) {
    // Evitar peticiones duplicadas si se hace clic muy cerca
    if (lastLat && lastLng) {
        const dist = Math.sqrt(Math.pow(lat - lastLat, 2) + Math.pow(lng - lastLng, 2));
        if (dist < 0.0001) {
            console.log("Ignorando clic repetido o muy cercano");
            return;
        }
    }
    lastLat = lat;
    lastLng = lng;

    console.log(`Cambio de ubicación: ${lat}, ${lng} - Obteniendo datos...`);

    // Mostrar estado de carga en la descripción
    if (ui.desc) ui.desc.textContent = "Cargando...";

    // Resetear valor de temperatura visualmente
    if (ui.tempDisplay) ui.tempDisplay.textContent = "--°C";

    // Mostrar mensaje de carga en el contenedor de la gráfica
    const chartContainer = document.getElementById('chart-container');
    if (chartContainer) {
        chartContainer.innerHTML = '<p style="text-align:center; width:100%; margin-top: 50px;">Cargando predicción...</p>';
    }

    // Llamar a las APIs
    fetchCurrentWeather(lat, lng);
    fetchForecast(lat, lng);
}

// Obtener Tiempo Actual (API)
async function fetchCurrentWeather(lat, lng) {
    const key = state.apiKey || CONFIG.DEFAULT_API_KEY;
    if (!key) {
        alert("Por favor, introduce una API Key válida.");
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${key}&units=metric&lang=es`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Fallo al obtener datos del tiempo');
        const data = await response.json();

        updateWeatherUI(data);
    } catch (error) {
        console.error("Error obteniendo tiempo:", error);
        if (ui.desc) ui.desc.textContent = "Error al cargar datos";
    }
}

// Obtener Predicción 5 días (API)
async function fetchForecast(lat, lng) {
    const key = state.apiKey || CONFIG.DEFAULT_API_KEY;
    if (!key) return;

    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${key}&units=metric&lang=es`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Fallo al obtener predicción');
        const data = await response.json();

        processForecastData(data);
    } catch (error) {
        console.error("Error obteniendo predicción:", error);
        const container = document.getElementById('chart-container');
        if (container) container.innerHTML = '<p style="text-align:center; color:red;">Error al cargar predicción</p>';
    }
}

// Actualizar UI con datos recibidos
function updateWeatherUI(data) {
    const now = new Date();

    // Nombre de Ciudad y País
    if (ui.cityDisplay) ui.cityDisplay.textContent = `${data.name || "Ubicación Desconocida"} (${data.sys.country || '-'})`;

    // Coordenadas
    if (ui.coordsDisplay) {
        ui.coordsDisplay.textContent = `${data.coord.lat.toFixed(4)}, ${data.coord.lon.toFixed(4)}`;
    }

    // Temperatura
    if (ui.tempDisplay) ui.tempDisplay.textContent = `${Math.round(data.main.temp)}°C`;

    // Mínima, Máxima y Sensación Térmica
    if (ui.minMax) {
        ui.minMax.textContent = `Min: ${Math.round(data.main.temp_min)}° / Max: ${Math.round(data.main.temp_max)}°`;
    }
    const feelsLike = document.getElementById('temp-feels-like');
    if (feelsLike) {
        feelsLike.textContent = `Sensación: ${Math.round(data.main.feels_like)}°C`;
    }

    // Humedad y Lluvia/Nieve
    if (ui.humidityDisplay) ui.humidityDisplay.textContent = `${data.main.humidity}%`;

    const rainSnow = document.getElementById('rain-snow');
    if (rainSnow) {
        let precip = '';
        // OpenWeatherMap devuelve rain['1h'] o snow['1h'] si hay precipitación reciente
        if (data.rain && data.rain['1h']) precip = `Lluvia: ${data.rain['1h']}mm`;
        else if (data.snow && data.snow['1h']) precip = `Nieve: ${data.snow['1h']}mm`;
        rainSnow.textContent = precip;
    }

    // Presión
    if (ui.pressureDisplay) ui.pressureDisplay.textContent = `${data.main.pressure} hPa`;

    // Viento
    if (ui.windDisplay) {
        const speed = data.wind.speed; // m/s
        const deg = data.wind.deg;
        const dir = getWindDirection(deg);
        ui.windDisplay.textContent = `${speed} m/s (${dir} - ${deg}°)`;
    }

    // Descripción e Icono
    if (data.weather && data.weather.length > 0) {
        const weather = data.weather[0];
        if (ui.desc) ui.desc.textContent = weather.description;
        if (ui.icon) {
            ui.icon.src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
            ui.icon.style.display = 'block';
        }
    }

    // Pie de página con última actualización
    let footer = document.getElementById('weather-updated-footer');
    if (!footer) {
        const card = ui.tempDisplay.closest('.weather-card');
        if (card) {
            footer = document.createElement('div');
            footer.id = 'weather-updated-footer';
            footer.style.textAlign = 'right';
            footer.style.fontSize = '0.75rem';
            footer.style.color = '#aaa';
            footer.style.marginTop = '1rem';
            card.appendChild(footer);
        }
    }
    if (footer) {
        footer.textContent = `Última actualización: ${now.toLocaleTimeString()}`;
    }
}

// Helper: Dirección del Viento (Grados a Cardinal)
function getWindDirection(deg) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
}

// Procesar datos de predicción y renderizar gráficas
function processForecastData(data) {
    // Guardar datos para reutilizar al cambiar métricas
    state.latestForecast = data;

    // 1. Renderizar Gráfica de Temperatura (Estándar)
    renderForecastChart(data);

    // 2. Renderizar Gráfica Secundaria (Según selector)
    updateMetricChart();
}

// Actualizar gráfica secundaria según selector
function updateMetricChart() {
    if (!state.latestForecast || !elements.metricSelect) return;

    const metricType = elements.metricSelect.value; // humidity, pressure, wind, rain
    renderMetricChart(state.latestForecast, metricType);
}

// Renderizar Gráfica de Temperatura (Chart.js)
function renderForecastChart(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    // Resetear contenedor si es necesario o asegurar que existe el canvas
    // La estrategia más limpia es destruir la gráfica anterior si existe
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;

    if (state.chart) {
        state.chart.destroy();
    }

    // Parsear datos (limitamos a 50 puntos para no sobrecargar visualmente)
    const list = data.list.slice(0, 50);
    const labels = list.map(item => {
        const date = new Date(item.dt * 1000);
        return date.toLocaleTimeString('es-ES', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    });
    const temps = list.map(item => item.main.temp);

    // Crear nueva instancia de Chart
    state.chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperatura (°C)',
                data: temps,
                borderColor: 'rgba(255, 159, 64, 1)',
                backgroundColor: 'rgba(255, 159, 64, 0.2)',
                borderWidth: 2,
                tension: 0.3,
                fill: true,
                pointRadius: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                y: { beginAtZero: false, title: { display: true, text: '°C' } },
                x: { ticks: { maxTicksLimit: 8 } }
            }
        }
    });
}

// Renderizar Gráfica Secundaria
function renderMetricChart(data, metricType) {
    const ctx = document.getElementById('metricChart');
    if (!ctx) return;

    if (state.chartMetric) {
        state.chartMetric.destroy();
    }

    const list = data.list.slice(0, 50);
    const labels = list.map(item => {
        const date = new Date(item.dt * 1000);
        return date.toLocaleTimeString('es-ES', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    });

    let datasetData = [];
    let label = '';
    let color = '';
    let unit = '';
    let beginAtZero = true;

    // Configuración según el tipo de métrica elegida
    switch (metricType) {
        case 'humidity':
            datasetData = list.map(item => item.main.humidity);
            label = 'Humedad';
            unit = '%';
            color = 'rgba(54, 162, 235, 1)'; // Azul
            beginAtZero = true;
            break;
        case 'pressure':
            datasetData = list.map(item => item.main.pressure);
            label = 'Presión';
            unit = 'hPa';
            color = 'rgba(153, 102, 255, 1)'; // Morado
            beginAtZero = false; // La presión varía poco en rango absoluto
            break;
        case 'wind':
            datasetData = list.map(item => item.wind.speed);
            label = 'Viento';
            unit = 'm/s';
            color = 'rgba(75, 192, 192, 1)'; // Verde Agua
            beginAtZero = true;
            break;
        case 'rain':
            // Lluvia puede no existir en todos los pasos de tiempo, asumimos 0 si no existe
            datasetData = list.map(item => (item.rain && item.rain['3h']) ? item.rain['3h'] : 0);
            label = 'Precipitación (3h)';
            unit = 'mm';
            color = 'rgba(255, 99, 132, 1)'; // Rojo
            beginAtZero = true;
            break;
        default:
            return;
    }

    // Crear gráfica secundaria
    state.chartMetric = new Chart(ctx, {
        type: metricType === 'rain' ? 'bar' : 'line', // Barras para lluvia quedan mejor
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: datasetData,
                borderColor: color,
                backgroundColor: color.replace('1)', '0.2)'), // Mismo color pero transparente para relleno
                borderWidth: 2,
                tension: 0.3,
                fill: true,
                pointRadius: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                y: {
                    beginAtZero: beginAtZero,
                    title: { display: true, text: unit }
                },
                x: {
                    ticks: { maxTicksLimit: 8 }
                }
            }
        }
    });
}

// Helper: Actualizar UI de coordenadas
function updateUI(lat, lng) {
    if (elements.coordsDisplay) {
        elements.coordsDisplay.textContent = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
}
