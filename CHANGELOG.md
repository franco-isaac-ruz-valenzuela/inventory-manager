# Registro de cambios

Git conserva los archivos y commits exactos. La versión npm sigue en `1.0.0`;
no se inventan versiones retroactivas.

## 2026-12-03 — Confiabilidad del cotizador

- Compartir para WhatsApp genera una imagen PNG de la cotización completa, con descarga alternativa si el portapapeles no admite imágenes.

- Barra de acciones reorganizada con menús para compartir y opciones secundarias, totales separados y distribución adaptable.
- Vendedor y correo por cuenta; los documentos guardados conservan su autor, y nuevos/duplicados usan la identidad activa.

- Comprobante atómico por número de cotización para evitar compras duplicadas y control de permisos en las acciones de compra.
- Estado visible de guardado local/nube, autoguardado estable, copias locales por cuenta y recuperación explícita del formato anterior.
- Impresión sin cambios de número; validación de exportaciones, descuentos coherentes en filas nuevas y aviso de totales provisionales.
- Reglas de cotizaciones limitan escrituras en la nube a editores; requieren despliegue para entrar en vigor en producción.
- Validación: 20 pruebas unitarias, 15 pruebas de seguridad con datos ficticios en emulador y compilación de producción correctas. No se modificaron existencias reales.

## 2026-10-12 — Documentación

- Índice, manual, administración, arquitectura/datos, despliegue, operación,
  recuperación, pruebas y planificación de privacidad/expansión.
- Límites y funciones pendientes; plantilla para próximos cambios.
- Cambio documental: no altera stock, permisos ni comportamiento.
- Documentación generalizada por roles y bodega, sin nombres de usuarios,
  identidades concretas ni ubicación de la instalación.

## 2026-10-12 — Filtros contraíbles (`8fffc65`)

- Panel compartido entre Inventario y Conteo Físico; conserva selecciones al ocultar.
- Búsqueda y resumen visibles.
- Compilación correcta y estado de despliegue Vercel exitoso.

## 2026-10-12 — Integridad y operación (`45c389a`)

- Transacciones para stock, auditoría, recibos de nota y conciliaciones.
- Rechazo de duplicados y cantidades absolutas desactualizadas; copia de bajas.
- Validación de cantidades/planillas e importaciones atómicas con límites.
- Editores por UID; consultas autorizadas y administración de accesos por el administrador.
- Conteo conserva entradas pendientes y ordena guardados.
- Historial paginado, filtros por familia/medida/color e interfaz sobria.
- Salidas de build/dev separadas localmente y salida estándar en Vercel.
- Dependencias actualizadas y cabeceras de seguridad.
- Evidencia de esa revisión: 3 pruebas de validación y 12 de seguridad aprobadas,
  compilación correcta y auditoría de dependencias sin avisos conocidos entonces.
- Reglas publicadas en el proyecto productivo; código publicado por GitHub/Vercel.
- El usuario confirmó que el conteo funciona en su uso real.

## Antecedentes

- `6aca462`: identificación visible del perfil de encargado de bodega.
- `f2d0ff4`: botones de edición móvil.
- `f366faf`: sincronización y persistencia anterior del conteo.

Estos antecedentes provienen de mensajes Git; no se reconstruyen fechas ni
pruebas que no se registraron en esta revisión.
