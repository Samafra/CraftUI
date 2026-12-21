# Validación A.2

Fecha: 21 de diciembre de 2026. Entorno: Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm ci con lockfile de workspaces | Correcta |
| Construcción limpia de cuatro paquetes y catálogo | Correcta |
| TypeScript estricto del catálogo, pruebas y biblioteca | Correcta |
| Vitest (regresión) | 6/6 |
| Consumidor independiente de cuatro tarballs | Correcta: instalación, declaraciones, build, ESM y CSS |
| Playwright (regresión) | 4/4 |
| npm audit (incluye desarrollo) | 0 vulnerabilidades notificadas |

El consumidor compila fuera del repositorio desde paquetes reales, no fuentes ni enlaces de workspace. Comprueba los exports ESM mediante render estático, declaraciones públicas y selectores CSS prefijados. Los cuatro tarballs quedan en un directorio temporal que se elimina. El catálogo incluye los seis controles de A.1 y conserva su comportamiento.

Avisos no bloqueantes: tamaño del chunk del catálogo (628,10 kB, 196,91 kB gzip), directivas «use client» ignoradas de Lucide, datos de Browserslist antiguos y avisos npm del entorno. No se ha certificado compatibilidad en Safari, VoiceOver ni otros navegadores; queda validar macOS Monterey. Tampoco se ha probado CraftScript todavía. El sistema de identidad visual y los temas definitivos son trabajo de B.

## Comprobaciones manuales reducidas

1. Ejecuta `npm ci && npm run validate && npm run dev` desde la raíz y abre el catálogo: la aplicación debe mostrar la fase A.2.
2. Prueba el formulario y el diálogo, incluyendo un selector o calendario: deben conservar el comportamiento y los estilos de A.1.
3. Comprueba la ordenación, paginación y selección de la tabla.

No es preciso repetir individualmente los 10 casos automáticos. Pendiente de confirmación en el Mac del usuario.

## Cierre

El usuario confirmó las 3 comprobaciones manuales y las validaciones automáticas de A.2 antes de empezar B.
