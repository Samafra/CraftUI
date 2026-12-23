# G.1 — Accesibilidad y adaptación del catálogo

## Alcance

Se revisan los componentes ya implementados, sin cambiar sus contratos públicos ni añadir dependencias. Se utilizan los tests de Vitest y Playwright existentes y axe-core con las etiquetas WCAG de nivel A/AA hasta 2.2.

## Hallazgos y correcciones

- En la inspección inicial, los segmentos de hora y minuto del campo Hora de entrega medían aproximadamente 9 × 24 y 18 × 24 píxeles CSS. Axe detectaba dos áreas de interacción insuficientes en los ocho escenarios. Se establece un mínimo de 24 × 24 píxeles CSS para cada segmento editable de fecha y hora, conservando el foco visible.
- El catálogo incorpora un enlace de salto al contenido, visible al enfocarlo, y permite enfocar las secciones enlazadas sin añadir paradas de tabulación. El índice sigue el mismo orden del documento y marca la ubicación del fragmento actual incluso al retroceder en el historial.
- Se revisa el contraste del foco del índice en ambos temas y el espacio al navegar a una sección.

## Auditoría en navegador Chromium

| Ancho (px CSS) | Claro: infracciones axe | Oscuro: infracciones axe | Desbordamiento de página |
|---|---:|---:|---|
| 320 | 0 | 0 | No |
| 390 | 0 | 0 | No |
| 768 | 0 | 0 | No |
| 1280 | 0 | 0 | No |

Se espera la carga del ejemplo de datos remotos antes de cada auditoría. A 320 × 640 px, en oscuro, se auditan además diálogo, calendario, selector, menú de acciones y panel lateral abiertos, validación de formulario y error remoto; todos sin infracciones detectadas. Los overlays revisados permanecen dentro del viewport y cierran con Escape. Las tablas pueden tener desplazamiento horizontal interno.

Las cuatro nuevas pruebas E2E cubren la matriz, navegación por teclado e historial, tamaño mínimo de los segmentos y los estados dinámicos. La cobertura automatizada no certifica el cumplimiento íntegro de WCAG: quedan fuera de esta auditoría una revisión exhaustiva con tecnología de asistencia, todos los navegadores y todas las combinaciones posibles de contenido e interacción.

## Validación local abreviada

```bash
git switch develop
git pull --ff-only origin develop
npm run validate
npm run dev:catalog
```

No se han modificado las dependencias; si todavía no están instaladas, ejecutar npm ci antes de validar. Abrir la URL de Vite.

1. Recargar el catálogo, pulsar Tab y Enter sobre Saltar al contenido principal; el siguiente Tab debe enfocar Tema. Elegir una sección del índice y retroceder; comprobar la ubicación activa.
2. Cambiar entre claro y oscuro, estrechar la ventana y comprobar los campos de fecha/hora: segmentos legibles y seleccionables, foco visible y sin desplazamiento horizontal de la página.
3. Abrir calendario, diálogo y panel lateral; comprobar que Escape cierra y que se recupera el foco del activador.

Las pruebas de navegador automatizadas se ejecutan con npm run test:e2e (requiere Chromium instalado mediante Playwright). La revisión manual en Monterey/Safari y con VoiceOver sigue pendiente; no se presupone validación local de fases anteriores.

Próxima subfase: G.2, internacionalización.
