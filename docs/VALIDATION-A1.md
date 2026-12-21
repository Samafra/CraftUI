# Validación A.1

Fecha: 21 de diciembre de 2026.

Entorno ejecutado: Linux x86_64, Node 24.24.0, npm 11.21.3; Chromium 158.0.8127.0 (binario externo al proyecto). El Chromium del sistema no disponía del ejecutable real; la descarga de Playwright fue bloqueada (HTTP 403). La alternativa de navegador permitió ejecutar íntegramente los tests. No se incorporó al lockfile ni al repositorio.

| Comprobación | Resultado |
|---|---|
| Instalación limpia con npm ci | Correcta |
| TypeScript estricto | Correcto |
| Vitest | 6/6 correctos |
| Build de producción | Correcto |
| Playwright | 4/4 correctos |
| npm audit (incluye desarrollo) | 0 vulnerabilidades notificadas |

Se corrigió el estado pendiente del botón utilizando la semántica nativa de React Aria, y una vulnerabilidad reportada de la versión inicial de Vitest mediante actualización a 5.1.2. Se evitó también el desbordamiento de la página en móvil de 390 px: la tabla puede desplazarse horizontalmente sin desplazar toda la página.

Pruebas de navegador: botones, validación, confirmación y Escape; selector, calendario, paginación, ordenación y selección; comprobación axe de reglas WCAG 2.0 y 2.1 niveles A/AA en estado inicial, sin infracciones detectadas; adaptación a 390 px. Esto no constituye una certificación completa de accesibilidad.

Build: JS 627,74 kB (196,76 kB gzip), CSS 8,69 kB (2,46 kB gzip). Vite señala el tamaño de un chunk y directivas «use client» ignoradas de Lucide; no impiden la ejecución SPA. Optimización y empaquetado como biblioteca pendientes. El entorno también muestra avisos de npm sobre configuración proxy y script de esbuild; no impidieron la instalación limpia ni las validaciones.

## Confirmación local mínima (macOS Monterey Intel)

1. Dentro del repositorio en develop, ejecutar `npm ci` y `npm run validate`; confirmar que las tres tareas son correctas.
2. Ejecutar `npm run dev`, abrir la URL y comprobar que la pantalla es legible y que los seis componentes aparecen.
3. Probar un campo vacío, introducir nombre, seleccionar Empresa, cambiar la fecha y confirmar/cancelar el diálogo; comprobar que no se envía información a servicios.
4. Ordenar por Cliente, cambiar de página, seleccionar una fila y reducir el ancho de ventana; la tabla puede desplazarse horizontalmente, la página no.

Pendiente de confirmación en el equipo del usuario. No se ha certificado Safari, VoiceOver ni el resto de navegadores/plataformas.

## Cierre

El usuario confirmó las 4 comprobaciones manuales y las validaciones automáticas en su Mac antes de comenzar A.2.
