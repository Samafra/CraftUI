# G.2 — Internacionalización

## Alcance

Se incorporan mensajes internos tipados en español, catalán e inglés, overrides parciales, formato regional con Intl y una muestra localizada. La biblioteca conserva la API de componentes y los tipos de datos previos. No cambian las dependencias ni se agregan workflows.

Las cinco nuevas pruebas de Vitest cubren resolución de locales, fallback, interpolación y formatos, independencia de providers, precedencia, actualización de caché de tablas, preservación de selección y datos, y retraducción de errores de archivo con validez nativa. Una prueba Playwright verifica el cambio regional real, los valores comprometidos, la paginación, el diálogo y su atributo lang, y axe a un ancho de 320 px.

## Resultado automático

- Compilación, comprobación de tipos y consumidor independiente: correctos.
- Vitest: 108/108 (103 anteriores + 5 nuevas).
- Playwright/Chromium: 42/42 (41 anteriores + 1 nueva). La muestra en catalán no presentó infracciones axe A/AA detectables a 320 px; sin desbordamiento horizontal de página.
- Se mantuvo la matriz de accesibilidad G.1 (claro/oscuro × cuatro anchos) y la navegación por teclado.

## Validación abreviada en macOS

```bash
git switch develop
git pull --ff-only origin develop
npm run validate
npm run dev:catalog
```

Abrir Internacionalización y desplegar Probar idiomas y formatos.

1. Cambiar Español → English → Català: observar textos internos de selección, fechas, contraseña y paginación; comprobar que el importe, la cantidad y la fecha se presentan según la región y que el JSON mantiene los datos.
2. Avanzar una página, cambiar de idioma y comprobar que se mantiene la página. Modificar un valor de cantidad y cambiar de idioma tras confirmar la edición.
3. Abrir la demostración del diálogo en inglés y comprobar Confirm, Cancel y Escape. Estrechar la ventana y comprobar la legibilidad.

Pendiente de confirmación en Monterey/Safari. La auditoría automática en Chromium no constituye certificación WCAG ni compatibilidad exhaustiva de todas las lenguas. El resto del catálogo permanece en español, y los controles nativos del sistema y textos de negocio no son traducidos automáticamente por CraftUI.

Próxima subfase: G.3, documentación y ejemplos de consumo, preparación del CRUD.
