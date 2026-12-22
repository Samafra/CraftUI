# Validación E.1

22 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 62/62 (56 de regresión + 6 nuevas) |
| Playwright | 22/22 (20 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron enlaces con URL real, navegación por fragmento mediante teclado y puntero, destino de nueva pestaña protegido, descarga (atributo HTML), estado actual y deshabilitado, jerarquía ordenada de ancestros y último elemento, pestañas controladas/internas, recuperación de selección ante colección dinámica, colección vacía y todos deshabilitados, asociaciones tab/panel, saltar pestaña deshabilitada, activación automática y manual, conservación opcional del estado, tema oscuro y ancho móvil de 390 px. En jsdom fue necesario un shim exclusivamente de test para CSS.escape empleado por React Aria; Chromium utiliza la implementación nativa. El consumidor externo valida exports, tipos, SSR, ESM y aislamiento CSS. No se modificaron las dependencias ni el lockfile.

Avisos no bloqueantes: chunk de catálogo 803,67 kB (246,34 kB gzip), consumidor 782,44 kB (240,45 kB gzip), directivas «use client» ignoradas de Lucide, avisos de Browserslist/npm. No se ha certificado Safari/VoiceOver ni la integración CraftScript. Se mantienen los enlaces nativos sin instalar un router; no se ha hecho una visita de red al destino externo ni una descarga real. No se incluyen pestañas cerrables/arrastrables, con URL asociada, ni un menú de desbordamiento de la ruta. Los paneles se desmontan al cambiar por defecto; si se conservan montados sus campos pueden participar en un formulario común, aunque estén ocultos.

## Comprobaciones manuales mínimas

Ejecuta `npm ci && npm run validate && npm run dev:catalog`. En el apartado Navegación:

1. Activa «Ir a los clientes», vuelve a Navegación y prueba «Repositorio CraftUI» (nueva pestaña) y «Enlace deshabilitado». En Ruta del expediente, comprueba los ancestros y que el último elemento no navega.
2. En Pestañas de expediente, usa las flechas izquierda/derecha: Archivado se omite. Escribe una nota, cambia a Resumen y regresa a Notas; debe conservarse el contenido.
3. En Pestañas verticales, mueve el foco con arriba/abajo y activa con Enter o Espacio. Comprueba también el tema oscuro y el ancho reducido.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3 ni D.1–D.4.
