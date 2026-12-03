# Cotizador

El apartado `/cotizador` permite preparar presupuestos con productos buscados por SKU o nombre, catálogo de precios netos en CLP, descuentos por línea, IVA del 19% y total. Los valores se pueden editar. El descuento seleccionado se aplica a productos nuevos y el botón Aplicar lo extiende a las filas existentes. El giro del cliente no modifica automáticamente los precios.

## Guardado y recuperación

El vendedor y el correo de contacto se completan con la cuenta activa: el nombre registrado en el acceso o en el perfil de autenticación. Franco aparece como Franco Ruz y los demás usuarios con su propio nombre; no se reutiliza un vendedor fijo. Limpiar o duplicar toma los datos de la cuenta actual. Al abrir una cotización guardada se conserva el vendedor y el contacto del documento original. Ambos campos siguen siendo editables.

Guardar e Imprimir / PDF quedan visibles; Compartir agrupa Copiar imagen para WhatsApp, Descargar imagen PNG y Excel; Más reúne duplicar, limpiar, recuperación y eliminación. Abrir cotización guardada despliega la búsqueda y la lista. La compra tiene su propio botón junto al aviso de descuento de stock. Los controles y totales se adaptan al ancho disponible.

Guardar muestra si la cotización quedó en la nube o solamente en este equipo. El autoguardado intenta conservar cambios cada 30 segundos; si falla también la copia local se muestra el error. Los cambios durante un guardado permanecen pendientes. Hay confirmación antes de limpiar o cargar otra cotización con cambios pendientes y aviso al cerrar la ventana. No sustituye guardar antes de navegar a otra sección de la aplicación.

Las copias locales se separan por cuenta. Recuperar anteriores permite importar explícitamente las copias del formato local anterior, que compartían el navegador; no elimina los originales ni las sube automáticamente a la nube. Cargar consulta la nube y conserva una copia local más reciente cuando corresponde. Los usuarios de consulta pueden preparar y guardar copias locales; solo los editores guardan o eliminan en la nube. Las reglas actualizadas de `firestore.rules` deben desplegarse para aplicar esa restricción en producción.

## Compra, impresión y exportaciones

Guardar, imprimir y exportar no descuentan stock. Confirmar compra requiere un editor y la confirmación explícita del usuario. Se valida el cliente, las cantidades, los precios, los descuentos y las existencias; se informa de productos sin coincidencia en inventario. El descuento usa la transacción de inventario existente con un comprobante `COTIZACION-<número>`: los reintentos o la reapertura no pueden descontar nuevamente la misma cotización. Esta protección se aplica a compras confirmadas con el nuevo comprobante; no reconstruye comprobantes de compras históricas. Para otra venta se debe duplicar y asignar otro número. Borrar una cotización no revierte stock ni borra el comprobante.

La impresión no cambia el número, ni siquiera al cancelar. Excel y WhatsApp requieren filas válidas; Excel recalcula los totales en lugar de aceptar importes incompletos. El indicador de total provisional señala las filas que deben corregirse antes de emitir el documento.

### Imagen para WhatsApp

Compartir → Copiar imagen para WhatsApp genera un PNG blanco en alta resolución con marcas, vendedor, cliente, productos, descuentos, neto, IVA, total, condiciones y contacto. Después se pega la imagen en el chat con Ctrl+V. No envía mensajes automáticamente. La generación se realiza localmente en el navegador y no envía los datos a un servicio de imágenes.

Descargar imagen PNG permite adjuntar el archivo manualmente. Si el navegador bloquea el portapapeles de imágenes, la opción Copiar también descarga el PNG y lo informa. Los documentos demasiado extensos para mantener legibilidad indican usar PDF. Se validan las filas y se recalculan los totales; no aparecen botones de edición en la imagen.

El enlace fijo de la rama principal es https://inventory-manager-git-main-franco-isaac-ruz-valenzuela.vercel.app/cotizador. Las direcciones con un identificador aleatorio de despliegue conservan una versión concreta y no cambian con futuras publicaciones.

## Consulta del cliente

El RUT se valida localmente mediante módulo 11. El botón Consultar RUT en SII (o Enter en el campo RUT) consulta `/api/sii` con la sesión de Firebase y completa razón social, inicio de actividades, fecha de consulta y actividades económicas vigentes. El detalle muestra códigos, descripciones y fechas. Al cambiar el RUT se cancela la consulta anterior y se borran los datos asociados. Los errores permiten reintentar o abrir https://www2.sii.cl/stc/noauthz.

La clasificación sugerida usa los códigos de construcción de las divisiones 41, 42 y 43 y los giros de ferretería 466302 y 475201, además de descripciones explícitas de ferretería. La venta de materiales y el arriendo de maquinaria de construcción no bastan para clasificar como constructora. Para texto manual se usa una orientación por descripción. Puede mostrar ambos sectores o Sin determinar. Es una inferencia de la aplicación, no una clasificación oficial del SII. Si se editan manualmente la razón social o las actividades se retira la indicación de datos obtenidos del SII.

## Consulta directa

Se verificó el servicio utilizado por la página pública del SII el 18-10-2026 con un RUT de empresa: `/app/stc/recurso/v1/recaptcha/key` informa si exige CAPTCHA; cuando `enable` es exactamente `false`, se consulta `/app/stc/recurso/v1/consulta/getConsultaData/` con `rut`, `dv`, `reAction: consultaSTC` y `reToken` en blanco, como hace la página pública. Se extraen `nombre`, `tieneInicio`, `fechaInicioActividades`, `fechaConsulta` y `girosNegocio`.

Si el SII activa CAPTCHA, rechaza la solicitud o cambia el formato, se detiene la consulta automática y se muestra un error con acceso al sitio oficial. Esta interfaz usada por la web puede cambiar. No hay credenciales del SII ni servicios de terceros. Las solicitudes y respuestas no se guardan en caché. El servidor verifica acceso al inventario con el token y las reglas existentes de Firestore. Aplica un límite de diez consultas por minuto por token en cada instancia; el límite no es distribuido entre servidores. Hay plazos máximos para Firebase y SII y se descartan respuestas de consultas canceladas.

## Validación

Ejecutar `npm test` y `npm run build`.
