# Mapa Meteorológico Interactivo

## Descripción del Proyecto
Aplicación web interactiva que permite a los usuarios consultar el estado del tiempo actual y la predicción meteorológica para cualquier lugar del mundo. Utiliza mapas interactivos para la selección de ubicación y gráficas dinámicas para visualizar la evolución del clima.

## Objetivos
- Integrar servicios de mapas (Leaflet) con APIs de datos meteorológicos (OpenWeatherMap).
- Visualizar datos complejos (predicciones) mediante gráficas claras (Chart.js).
- Implementar geolocalización para mejorar la experiencia de usuario.
- Crear una interfaz responsiva y amigable.

## Funcionalidades
1.  **Mapa Interactivo**: Navegación mundial con posibilidad de hacer clic en cualquier punto.
2.  **Geolocalización**: Detección automática de la ubicación del usuario al iniciar.
3.  **Datos en Tiempo Real**:
    *   Temperatura (Actual, Mínima, Máxima, Sensación Térmica).
    *   Condiciones atmosféricas (Humedad, Presión, Viento, Precipitación).
    *   Iconos meteorológicos dinámicos.
4.  **Predicciones Visuales**:
    *   Gráfica principal de temperatura (5 días / 3 horas).
    *   Gráfica secundaria configurable (Humedad, Presión, Viento, Lluvia).

## Tecnologías Utilizadas
- **HTML5**: Estructura semántica.
- **CSS3**: Diseño responsivo (Flexbox/Grid), variables CSS.
- **JavaScript (ES6+)**: Lógica de cliente, fetch API, manipulación del DOM.

## APIs Utilizadas
- **[Leaflet](https://leafletjs.com/)** (v1.9.4): Renderizado de mapas y marcadores (OpenStreetMap).
- **[Chart.js](https://www.chartjs.org/)**: Renderizado de gráficas lineales y de barras.
- **[OpenWeatherMap](https://openweathermap.org/)**:
    *   *Current Weather Data*: Para el estado actual.
    *   *5 Day / 3 Hour Forecast*: Para las gráficas de predicción.

## Estructura del Proyecto
```
/
├── index.html      # Página principal
├── css/
│   └── styles.css  # Hoja de estilos
├── js/
│   └── app.js      # Lógica principal (comentado en español)
├── assets/         # Recursos (imágenes, iconos)
└── README.md       # Documentación del proyecto
```

## Instrucciones de Ejecución
Este proyecto no requiere compilación ni instalación de dependencias de servidor (Node.js).

### Opción Recomendada: Live Server (VS Code)
1.  Abre la carpeta del proyecto en Visual Studio Code.
2.  Instala la extensión **Live Server** (si no la tienes).
3.  Haz clic derecho en el archivo `index.html`.
4.  Selecciona **"Open with Live Server"**.
5.  La aplicación se abrirá automáticamente en tu navegador (usualmente `http://127.0.0.1:5500`).

### Opción Alternativa
Puedes abrir el archivo `index.html` directamente en tu navegador, aunque algunas funciones de geolocalización podrían requerir un contexto seguro (https o localhost).

## Uso de la Aplicación
1.  **Inicio**: Al cargar, acepta el permiso de ubicación para ver el tiempo en tu zona. Si lo deniegas, el mapa se centrará en una ubicación por defecto.
2.  **Explorar**: Arrastra el mapa y haz clic en cualquier lugar.
3.  **Ver Datos**: El panel lateral (o inferior en móviles) actualizará los datos automáticamente.
4.  **Analizar Gráficas**: Observa la tendencia de temperatura. Usa el selector desplegable para cambiar la segunda gráfica y ver otros datos como lluvia o viento.

## Capturas
*(Espacio reservado para capturas de pantalla de la entrega)*

## Notas sobre la API Key
El proyecto incluye una API Key de OpenWeatherMap con fines educativos y de prueba. En un entorno de producción real, esta clave no debería estar expuesta directamente en el código del cliente.

## Autor y Curso
**Autor**: [Tu Nombre o Usuario]
**Curso**: [Nombre del Curso / Asignatura]
**Fecha**: Febrero 2026
