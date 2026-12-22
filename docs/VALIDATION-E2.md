# Validación E.2

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 68/68 (62 de regresión + 6 nuevas) |
| Playwright | 24/24 (22 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas cubren enlaces nativos, página actual controlada por la aplicación, estados deshabilitados, destino externo protegido, grupos con teclado y apertura por cambio de ruta, sidebar interno/controlado, foco y contenido oculto, historial y adaptación móvil. El consumidor externo comprueba exports, tipos, SSR, ESM y aislamiento CSS. No se han cambiado dependencias ni lockfile.

Avisos no bloqueantes: chunk de catálogo 808,09 kB (247,36 kB gzip), consumidor 785,17 kB (241,15 kB gzip), avisos de Lucide/Browserslist/npm. No se ha certificado Safari/VoiceOver ni la integración CraftScript. Se mantienen los enlaces nativos sin router; un grupo admite un nivel de descendientes. El sidebar es un panel en línea, no un drawer modal, y no persiste el estado automáticamente.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Menús y barras»:

1. Selecciona Clientes e Informes desde la barra horizontal. Comprueba que se actualiza la página activa en las tres navegaciones y que Atrás restaura la ruta anterior. Administración no debe navegar.
2. En la barra lateral, abre/cierra Gestión con Enter o Espacio y contrae/expande el menú. Comprueba que Tab no entra en el contenido oculto y que el grupo conserva su estado.
3. En tema oscuro y ventana estrecha, verifica lectura, foco visible y que los menús se ajustan sin desbordamiento horizontal.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1–D.4 ni E.1.
