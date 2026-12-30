# Mi dinero · Control financiero
## Versión PWA para GitHub Pages

Esta carpeta es la aplicación terminada, sin compilación, dependencias ni servicios externos necesarios para el registro local. Conserva los colores, estructura, tipografía, indicadores y formularios de la aplicación original. Los gastos, ingresos, reembolsos, transferencias, inversión, categorías, filtros, archivo, edición, porcentajes de avance, presupuestos mensuales y exportación CSV funcionan en el dispositivo. Se añade la copia JSON completa y el soporte PWA. No hay imágenes externas; los iconos PNG están incluidos.

**Privacidad:** GitHub Pages gratuito sirve archivos públicos. El código no incluye registros, importes personales preconfigurados, credenciales ni identificadores de cuenta. El archivo privado de datos se entrega aparte y NO debe subirse a GitHub, a ningún repositorio ni a una carpeta pública. Incluye movimientos, clasificaciones, presupuestos, anotaciones y estado de archivo/duplicado del sitio original. Tras importar ese archivo, se restablecen los datos de la fecha de la exportación.

## 1. Publicación gratuita

1. Crea un repositorio público en GitHub llamado `mi-dinero`. Es preferible usar un origen dedicado que no comparta código con otras apps inseguras.
2. Descomprime el ZIP y añade todos los archivos **de esta carpeta** a la raíz de la rama `main` (también `.nojekyll`, archivo oculto que evita Jekyll). No subas el JSON privado, copias CSV, ni datos financieros.
3. En **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y pulsa **Save**.
4. Espera a que GitHub muestre la dirección definitiva. En un repositorio de proyecto será del tipo `https://TU-USUARIO.github.io/mi-dinero/`. Habilita **Enforce HTTPS** si no está habilitado.
5. Abre la URL exacta. No abras `index.html` directamente desde Archivos del iPhone: para instalar y usar el service worker se necesita HTTPS (o localhost para pruebas). Todos los enlaces son relativos y funcionan también en la raíz de GitHub Pages.

Guía oficial: https://docs.github.com/en/pages/quickstart

## 2. Instalar en iPhone e importar los datos privados

1. Abre la URL publicada en **Safari** y deja que termine de cargar.
2. Pulsa Compartir (puede estar en el menú de página) → **Añadir a pantalla de inicio**. Si aparece **Abrir como app web**, actívalo. Pulsa Añadir.
3. Abre Mi dinero mediante su icono de la pantalla de inicio (no desde la pestaña normal de Safari).
4. Guarda el archivo **Mi_Dinero_DATOS_PRIVADOS.json** en Archivos, preferiblemente en almacenamiento privado.
5. En la app instalada, pulsa **Importar**, selecciona ese archivo y confirma **Importar archivo**. No publiques el JSON. Verifica que se hayan recuperado los movimientos y el presupuesto.
6. La app funciona sin conexión posterior a la primera carga completa y activación del service worker. Prueba abriéndola una vez con conexión y luego en modo avión.
7. Usa **Copia JSON** para guardar periódicamente una copia de todos los meses, presupuestos, tipos, registros archivados y referencias, y **Exportar CSV** para el mes seleccionado. La app instalada y Safari pueden tener almacenamientos distintos; importa en la app instalada. Borrar datos web o eliminar la aplicación puede borrar registros. El respaldo es sensible, guárdalo de forma privada.

Guía oficial: https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios

## 3. ¿Dónde se guardan los datos?

IndexedDB, almacenamiento local del navegador o aplicación instalada. El service worker guarda exclusivamente el HTML, CSS, JavaScript, manifest e iconos de la interfaz. No guarda archivos de respaldo ni respuestas de API. No se envían tus movimientos a GitHub, no hay telemetría, anuncios ni enlaces a terceros. Los archivos públicos no contienen claves. La base local no es una bóveda cifrada independiente; usa bloqueo del dispositivo y no compartas el perfil del navegador. Los proyectos Pages de una misma cuenta comparten origen; código de otras páginas en ese origen puede acceder al almacenamiento, por lo que se recomienda un origen dedicado y de confianza.

La restauración de copias completas conserva los datos existentes en caso de referencia o ID repetido, no los reemplaza silenciosamente. Para una réplica exacta del respaldo inicial, importa en una instalación vacía. Los avisos bancarios potencialmente duplicados respecto de un gasto manual se marcan como pendientes y se pueden resolver editando el registro.

## 4. Automatización de Lucho y sincronización bancaria

La web anterior de ChatGPT Sites utiliza una API con autenticación de ChatGPT y una base D1 remota. GitHub Pages solo sirve archivos estáticos: no puede ejecutar ese Worker, no puede leer Gmail ni utilizar la sesión de ChatGPT Sites. Esta PWA usa un adaptador local con el mismo contrato de datos para que las funciones personales estén disponibles incluso sin red.

- **La automatización de Lucho sigue funcionando en la web original.** No se modifica, desactiva ni cambia su base de datos al publicar esta copia. Las notificaciones y el registro automático siguen basándose en aquella web; los gastos que se añadan localmente en la PWA no llegarán automáticamente a Lucho. No creas que ambas bases están sincronizadas.
- Pide a Lucho un archivo actualizado de movimientos o una nueva copia privada para importar en la PWA. Usa referencias bancarias estables para prevenir duplicados. Conserva copias completas y reconcilia cambios hechos en las dos aplicaciones.
- Si quieres un único registro vivo entre iPhone, ordenador y Lucho, conserva por ahora la web original y añádela a la pantalla de inicio desde Safari. Para migrar la sincronización a GitHub Pages necesitarás además una API protegida y una base de datos externa.

### Diseño seguro para esa segunda fase (no desplegado en este ZIP)

1. Publica solamente estos recursos estáticos en Pages. Aloja la API en un servicio HTTPS con autenticación real (por ejemplo, un Worker o función serverless con una base de datos y proveedor de identidad). Los niveles gratuitos pueden cambiar.
2. Autentica con un proveedor OIDC/OAuth adecuado. El servidor debe validar firma, emisor, audiencia, vencimiento y sujeto de cada token. No aceptes un identificador de usuario enviado por el cliente como autenticación. Nunca expongas la cabecera de identidad confiada del servidor original como si fuera una clave de acceso.
3. Usa datos separados por propietario y políticas de acceso por fila, o consultas del servidor filtradas estrictamente por el sujeto autenticado. Una referencia única por propietario evita repetir un mismo aviso bancario. La API debe validar importes enteros en centavos, fechas y tipos.
4. Conserva las rutas del contrato `store.js`: GET state por mes, PUT budget, POST entries, PATCH/DELETE entries por ID, POST import. Añade una copia de seguridad autenticada y un canal de sincronización con control de versión, conflicto y confirmación de escrituras. Configura CORS solo para el origen dedicado de tu app. Nunca uses CORS como sustituto de autenticación.
5. Guarda las claves administrativas y credenciales de integraciones en variables secretas del servidor, no en JS, manifiesto, service worker, GitHub ni el archivo de datos. Las claves de administración de base de datos jamás deben llegar al navegador. Para autenticación de navegador usa el flujo oficial, claves públicas si corresponden, tokens de acceso de duración limitada, y revocación.
6. Solo tras comprobar acceso de Lucho a la nueva API privada y reconciliar todos los datos, cambia su automatización para que lea y escriba el mismo registro. Mantén la web original como referencia hasta verificar la migración.

Esta segunda fase aún necesita configurar y probar servicios externos. No es necesaria para usar la PWA local.

## 5. Estructura del proyecto

- `index.html`: interfaz original, adaptada a modo independiente.
- `styles.css`: estilos originales y ajustes de zonas seguras de iPhone.
- `app.js`: formularios, cálculos y visualización originales; importación y exportación.
- `store.js`: adaptador IndexedDB con validación, presupuesto, duplicados, respaldo y CRUD.
- `manifest.json`: configuración de instalación con rutas relativas.
- `service-worker.js`: caché estática para modo sin conexión.
- `pwa.js`: alta del service worker.
- `icons/`: iconos de 192 y 512 px, máscara y Apple touch de 180 px.
- `.nojekyll`: GitHub Pages sin compilación.
- `tests/store.test.cjs`: pruebas unitarias con datos ficticios (opcional, `node --test tests/store.test.cjs`).

Para actualizar archivos de la interfaz en el futuro, cambia también la versión de la caché en `service-worker.js`; cierra todas las ventanas de la app y vuelve a abrir para activar la nueva versión. No borres el almacenamiento local sin copia.

## 6. Verificación

Se validó la sintaxis JavaScript, los recursos y dimensiones de iconos, cálculo de centavos, herencia de presupuesto, edición, archivo, deduplicación y recuperación de datos. Se probó registro, persistencia tras recargar, edición y archivo en Chrome. Se verificó también la recuperación de los datos reales del respaldo, sin incluirlos en el código publicado. La presentación y rutas están diseñadas para Safari moderno en iPhone; la instalación final, modo avión y comportamiento de descarga necesitan confirmarse en el iPhone una vez que esté publicado por HTTPS. No se publicó el proyecto en GitHub ni se modificó el sitio original.
