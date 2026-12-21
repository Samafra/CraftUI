# Validación D.1

21 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado, consumidor externo) | Correcta |
| Vitest | 38/38 (32 de regresión + 6 nuevas) |
| Playwright | 14/14 (12 de regresión + 2 nuevas) |
| axe WCAG 2.0/2.1 A/AA seleccionadas | Sin infracciones detectadas en estados iniciales claro/oscuro y menú abierto oscuro |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas tras corrección |

Se verificaron formato y precisión monetaria EUR/JPY/KWD, valores nulos, límites y FormData; visibilidad de contraseña sin cambio de valor ni envío del formulario; búsqueda con Enter, Escape, botón de limpieza y recuperación de foco, y estados no editables. El consumidor externo comprueba los nuevos exports, tipos, SSR, ESM y aislamiento CSS. Revisión visual en claro, oscuro y 390 px, sin desbordamiento de página.

La auditoría inicial detectó GHSA-wp8c-jm64-5g84 (parse5) y su incidencia transitiva en jsdom. Se actualizó únicamente la dependencia de desarrollo jsdom de 26.1.0 a 27.0.1, resolviendo parse5 8.1.1 en el lockfile. La corrección no cambia versiones de dependencias de producción ni el rango Node declarado (22.12+ de la rama 22 o 24). Se comprobaron los requisitos de motor de las nuevas dependencias y se repitieron build, pruebas, consumidor y auditoría. La validación en Monterey con la versión instalada de Node queda pendiente.

Avisos no bloqueantes: chunk de catálogo 705,86 kB (220,07 kB gzip), consumidor 527,26 kB (164,83 kB gzip), directivas «use client» ignoradas de Lucide, datos Browserslist antiguos y avisos npm del entorno. No se ha certificado Safari/VoiceOver ni la integración CraftScript. No se implementa conversión monetaria, aritmética decimal exacta, autenticación ni búsqueda remota.

## Comprobaciones manuales mínimas

1. Ejecuta `npm ci && npm run validate && npm run dev:catalog`; en Formularios → Campos especializados, cambia el importe en EUR (por ejemplo 25,40) y comprueba el símbolo/formato, límites y valor de JPY de solo lectura.
2. Introduce una contraseña ficticia y alterna su visibilidad usando el icono y/o teclado; comprueba que no cambia.
3. Busca «cuaderno», confirma con Enter, limpia con Escape y con el botón; comprueba los resultados, tema oscuro y ancho reducido.

Pendiente de confirmación por el usuario en su Mac. El usuario solicitó continuar D.1 sin una confirmación explícita de C.2 y C.3, que no se registran como validadas manualmente.
