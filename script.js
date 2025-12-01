/*
 * Archivo: script.js
 * Contiene la lógica JavaScript para el dashboard y la navegación de la aplicación MonitorAir.
 */

// Inicialización de Lucide Icons al cargar el contenido (asegura que los iconos SVG se rendericen)
document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});


// --- Simulación de Datos del Dashboard ---
const simulatedData = {
    aqi: 88,
    pm25: 28,
    pm10: 55,
    co2: 480,
    temp: 17.5,
    humidity: 68
};

// Niveles AQI y su codificación de color
const aqiLevels = [
    { threshold: 0, status: 'BUENA', color: 'aqi-good', alertTitle: 'Calidad del Aire Buena', alertMsg: 'Disfruta de la actividad al aire libre sin restricciones.' },
    { threshold: 51, status: 'MODERADA', color: 'aqi-moderate', alertTitle: 'Calidad del Aire Moderada', alertMsg: 'Evita actividades físicas extenuantes al aire libre, especialmente si eres sensible.' },
    { threshold: 101, status: 'NO SALUDABLE', color: 'aqi-unhealthy', alertTitle: 'Calidad del Aire No Saludable', alertMsg: 'Se recomienda a todos limitar el tiempo al aire libre. Grupos sensibles deben permanecer en interiores.' },
];

/**
 * Determina la información de color y mensaje basada en el valor AQI actual.
 * @param {number} aqi - El valor actual del Índice de Calidad del Aire.
 * @returns {object} Objeto con status, color, alertTitle y alertMsg.
 */
function getAqiInfo(aqi) {
    // Recorre los niveles de mayor a menor para encontrar el umbral correcto
    for (const level of aqiLevels.slice().reverse()) {
        if (aqi >= level.threshold) {
            return level;
        }
    }
    return aqiLevels[0];
}

/**
 * Actualiza todos los elementos del Dashboard y del Mockup con nuevos datos.
 * @param {object} data - Objeto con los nuevos valores de sensores.
 */
function updateDashboard(data) {
    const info = getAqiInfo(data.aqi);

    // 1. Dashboard principal (AQI, Estado y Alerta)
    const aqiValueElement = document.getElementById('aqi-value');
    const aqiStatusElement = document.getElementById('aqi-status');
    const alertCard = document.getElementById('alert-card');

    if (aqiValueElement) aqiValueElement.textContent = data.aqi;
    
    if (aqiStatusElement) {
        // Elimina las clases de color AQI anteriores y aplica la nueva
        aqiStatusElement.classList.remove('aqi-good', 'aqi-moderate', 'aqi-unhealthy');
        aqiStatusElement.textContent = info.status;
        aqiStatusElement.classList.add(info.color); 
        aqiStatusElement.classList.add('text-white');
    }

    if (alertCard) {
        // Actualiza el color y el contenido de la tarjeta de alerta
        alertCard.classList.remove('aqi-good', 'aqi-moderate', 'aqi-unhealthy');
        // Usa la clase de color para el fondo de la alerta (definida en style.css)
        alertCard.classList.add(info.color, 'text-white'); 
        
        if (document.getElementById('alert-title')) document.getElementById('alert-title').textContent = info.alertTitle;
        if (document.getElementById('alert-message')) document.getElementById('alert-message').textContent = info.alertMsg;
    }

    // 2. Actualización de valores de sensores
    if (document.getElementById('pm25-value')) document.getElementById('pm25-value').textContent = data.pm25;
    if (document.getElementById('pm10-value')) document.getElementById('pm10-value').textContent = data.pm10;
    if (document.getElementById('co2-value')) document.getElementById('co2-value').textContent = data.co2;
    if (document.getElementById('temp-value')) document.getElementById('temp-value').textContent = data.temp.toFixed(1);
    if (document.getElementById('humidity-value')) document.getElementById('humidity-value').textContent = data.humidity;

    // 3. Dashboard Mockup (Landing Page)
    if (document.getElementById('mockup-aqi')) document.getElementById('mockup-aqi').textContent = data.aqi;
    if (document.getElementById('mockup-pm25')) document.getElementById('mockup-pm25').textContent = data.pm25;

    // 4. Barras de Gráficos (Dashboard)
    const tempPercent = (data.temp / 30) * 100; // Máx 30C = 100%
    const humidityPercent = data.humidity; // Máx 100% = 100%

    const tempBar = document.getElementById('temp-bar');
    const humidityBar = document.getElementById('humidity-bar');

    if (tempBar && humidityBar) {
        // Actualiza la altura de las barras con animación CSS (transición)
        tempBar.style.height = `${Math.min(tempPercent, 100)}%`;
        humidityBar.style.height = `${Math.min(humidityPercent, 100)}%`;
        
        // Actualiza el texto superpuesto en las barras
        const tempTextElement = tempBar.parentElement.querySelector('.relative.z-10.text-white.font-bold');
        const humidityTextElement = humidityBar.parentElement.querySelector('.relative.z-10.text-white.font-bold');
        
        if (tempTextElement) tempTextElement.textContent = `${data.temp.toFixed(1)} °C`;
        if (humidityTextElement) humidityTextElement.textContent = `${data.humidity} %`;
    }
}

// --- Navegación SPA (Single Page Application) ---

/**
 * Muestra la sección de contenido deseada y actualiza el estado activo de la navegación.
 * @param {string} sectionId - ID de la sección a mostrar ('landing', 'dashboard', etc.).
 * @param {HTMLElement | null} clickedElement - El elemento de navegación que fue clickeado.
 */
function showSection(sectionId, clickedElement = null) {
    // Oculta todas las secciones
    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('hidden');
    });
    // Muestra la sección deseada
    const targetSection = document.getElementById(sectionId + '-section');
    if (targetSection) {
        targetSection.classList.remove('hidden');
    }

    // Actualiza el estado activo de la navegación
    document.querySelectorAll('.nav-link').forEach(nav => {
        nav.classList.remove('active');
    });
    
    // Si se conoce el elemento clickeado (pasado como argumento)
    let navToActivate = clickedElement;

    // Si no se pasó, lo buscamos por ID (ej. al hacer click en el logo o un botón interno)
    if (!navToActivate) {
        if (sectionId === 'landing') navToActivate = document.getElementById('nav-landing');
        else if (sectionId === 'dashboard') navToActivate = document.getElementById('nav-dashboard');
        else if (sectionId === 'device') navToActivate = document.getElementById('nav-device');
        else if (sectionId === 'contact') navToActivate = document.getElementById('nav-contact');
    }

    if (navToActivate) {
        // La clase 'active' está definida en style.css
        navToActivate.classList.add('active');
    }
    
    // Cierra el menú móvil si está abierto
    closeMobileMenu();

    // Mueve el foco al inicio de la nueva sección para accesibilidad
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Hacemos que showSection esté disponible globalmente para los `onclick` en el HTML
window.showSection = showSection;


// --- Menú Móvil ---

/**
 * Oculta el menú de navegación móvil.
 */
function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
        mobileMenu.classList.add('hidden');
    }
}

// Hacemos que closeMobileMenu esté disponible globalmente para los `onclick` en el HTML
window.closeMobileMenu = closeMobileMenu;

// Configuración del botón de hamburguesa para el menú móvil
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
});


// --- Inicialización y Simulación de Intervalo ---

window.onload = function() {
    // 1. Carga inicial de datos simulados
    updateDashboard(simulatedData);

    // 2. Simulación de actualización de datos en tiempo real (cada 5 segundos)
    setInterval(() => {
        // Genera nuevos datos realistas
        const newAqi = Math.floor(Math.random() * (120 - 40 + 1)) + 40; // Rango 40-120
        const newPm25 = Math.floor(Math.random() * (40 - 15 + 1)) + 15;
        const newTemp = (Math.random() * (20 - 16) + 16).toFixed(1);
        const newHumidity = Math.floor(Math.random() * (75 - 60 + 1)) + 60;
        
        const newData = {
            aqi: newAqi,
            pm25: newPm25,
            pm10: newPm25 * 2 + Math.floor(Math.random() * 10), // PM10 siempre más alto que PM2.5
            co2: Math.floor(Math.random() * (550 - 400 + 1)) + 400,
            temp: parseFloat(newTemp),
            humidity: newHumidity
        };
        updateDashboard(newData);
    }, 5000);

    // 3. Determinar la sección inicial al cargar la página (basado en el hash de la URL)
    const hash = window.location.hash.substring(1).split('-section')[0];
    let initialSection = 'landing';
    let navElement = document.getElementById('nav-landing');

    if (hash === 'dashboard') {
        initialSection = 'dashboard';
        navElement = document.getElementById('nav-dashboard');
    } else if (hash === 'device') {
        initialSection = 'device';
        navElement = document.getElementById('nav-device');
    } else if (hash === 'contact') {
        initialSection = 'contact';
        navElement = document.getElementById('nav-contact');
    }
    
    // Muestra la sección correcta al cargar
    showSection(initialSection, navElement);
};