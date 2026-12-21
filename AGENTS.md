# Normas del proyecto CraftUI

- Trabajar únicamente en `develop`. Mantener `main` como base estable; no fusionar, publicar releases ni hacer force-push sin autorización.
- Respetar la alternativa C: React Aria como motor de interacción, Tailwind CSS y CSS variables como sistema visual, CVA para variantes, TypeScript como puente inicial hacia CraftScript.
- Identidad, API, documentación e iconografía propias o de terceros con licencias adecuadas; no reproducir recursos ni una interfaz propietaria.
- No añadir GitHub Actions. Mantener validación reproducible local con lockfile y scripts npm.
- Explicar decisiones no triviales en el código y documentación; conservar una API pública tipada que no filtre tipos de implementación sin justificación.
- Validar automáticamente antes de publicar; registrar cualquier prueba que no se pueda ejecutar. No ocultar fallos o certificar plataformas no probadas.
- Reducir validaciones manuales al conjunto necesario y concentrar los detalles en documentación del repositorio. Al cerrar una fase, indicar commit y estado, comandos locales y recomendar modelo y esfuerzo de razonamiento para la siguiente antes de solicitar su ejecución.
- Considerar especialmente macOS Monterey 12.7.4 Intel y manejo con trackpad. No asumir soporte de herramientas recientes; comprobarlo.
- No incluir credenciales, información privada, node_modules ni artefactos generados en Git.

## Política de validación eficiente

- Priorizar pruebas automáticas de los cambios y casos límite relevantes, reutilizando la suite de regresión; evitar escenarios nuevos redundantes y ejecuciones repetidas sin cambios.
- Ejecutar validaciones dirigidas durante el desarrollo y la suite de regresión y compilación antes de publicar cambios de código; una modificación exclusivamente documental no requiere repetir pruebas de código.
- Solicitar normalmente de 2 a 4 comprobaciones manuales agrupadas por fase, únicamente sobre comportamiento nuevo o afectado que requiera confirmación visual o en el Mac. Ampliarlas solo cuando el riesgo lo justifique, explicando brevemente el motivo.
- Presentar los resultados como totales y estado, un único bloque de comandos locales y una lista manual corta; no reproducir logs exitosos ni enumerar todas las pruebas automáticas. Detallar fallos y bloqueos cuando existan.
- Reducir el consumo de créditos sin eliminar cobertura relevante, ocultar errores ni declarar como realizadas pruebas no ejecutadas.
