# PLAYNETT

Tienda de videojuegos en línea hecha como proyecto universitario. Los jugadores pueden crear una cuenta, explorar el catálogo, buscar juegos, guardar favoritos, comprar, administrar su biblioteca y editar su perfil.

🔗 **Aplicación publicada:** <https://playnett.vercel.app>

## Descripción del proyecto

La **primera etapa** de Playnett era una página estática (HTML, CSS y JavaScript) con el catálogo escrito a mano, sin base de datos y con algunas funciones básicas (prácticas 1 a 7: mostrar el usuario, modo claro/oscuro, menú del usuario, contador de favoritos y cambio de imagen en las tarjetas).

En la **segunda etapa** (este proyecto integrador) la página se convirtió en una aplicación completa: tiene servidor, base de datos en la nube, cuentas de usuario y está publicada en Internet.

## Tecnologías utilizadas

| Parte | Tecnología |
|-------|------------|
| Frontend | HTML5, CSS3 (variables, Grid, Flexbox, media queries) y JavaScript sin frameworks |
| Backend | Node.js 22 + Express 5 (API REST) |
| Base de datos | MongoDB Atlas con Mongoose (esquemas, validaciones y *aggregation pipelines*) |
| Seguridad | Contraseñas cifradas con bcrypt, sesión con JWT en cookie `httpOnly` |
| Pruebas | `node:test` (API) y Playwright (navegador) |
| Control de versiones | Git y GitHub |
| Despliegue | Vercel (frontend en su CDN y la API como Vercel Function) |

## Funcionalidades nuevas (segunda etapa)

| # | Funcionalidad | Qué hace |
|---|---------------|----------|
| 1 | **Base de datos con MongoDB** | El catálogo, las cuentas, los favoritos, las compras y las reseñas se guardan en MongoDB Atlas, así que los datos se conservan. |
| 2 | **Registro e inicio de sesión** | Crear cuenta con validaciones (edad mínima, correo, contraseña segura, nombre de usuario disponible), recordar sesión, bloqueo tras 5 intentos fallidos y recuperar contraseña. |
| 3 | **Catálogo y búsqueda** | El catálogo se carga de la base de datos con filtros por categoría, precio y ofertas, orden y paginación. La búsqueda sugiere juegos mientras escribes y guarda un historial. |
| 4 | **Detalle del juego** | Al dar clic en un juego se ve su galería, tráiler, descripción, requisitos del sistema y reseñas de otros jugadores. |
| 5 | **Favoritos** | Agregar y quitar juegos de favoritos, verlos en su propia pantalla y recibir un aviso cuando un favorito entra en oferta. |
| 6 | **Comprar** | Resumen de compra con descuento, código promocional e IVA, pago con tarjeta o PayPal (simulado) y comprobante. |
| 7 | **Biblioteca** | Los juegos comprados u obtenidos gratis se guardan en la biblioteca, donde se pueden instalar y desinstalar (simulado) revisando el espacio del disco. |
| 8 | **Perfil** | Cambiar nombre de usuario y foto, cambiar contraseña, ver el historial de compras y elegir modo claro u oscuro. |

Además:

- **Validaciones** en los formularios (registro, inicio de sesión, pago, perfil) tanto en el navegador como en el servidor.
- **Diseño responsive**: la tienda se adapta a computadora, tableta y celular.

### Partes simuladas

- **Correos** (verificación, recuperar contraseña, comprobante): se imprimen en la consola del servidor. Con `MODO_DEMO=1` la página muestra el enlace para poder seguir el flujo.
- **Pagos**: no se cobra nada. Tarjeta aprobada `4242 4242 4242 4242` (cualquier fecha futura y CVV), rechazada `4000 0000 0000 0002`; PayPal rechazado `rechazado@paypal.com`. Códigos promocionales: `PLAYNETT10`, `GAMER20`.
- **Instalar / desinstalar**: una página web no puede instalar programas; la descarga se simula en el navegador y el servidor guarda qué está instalado y en qué unidad.
- **Google**: el inicio de sesión con Google necesita `GOOGLE_CLIENT_ID` (credencial OAuth de Google Cloud). Sin ella, el botón explica que no está configurado.

## Instalación

1. Instala **Node.js 22** o superior.
2. Clona el repositorio:

   ```bash
   git clone https://github.com/Ernesto-753/playnett.git
   cd playnett
   ```

3. Consigue una base de datos MongoDB:
   - **Atlas (recomendado, gratis):** crea un cluster en <https://www.mongodb.com/atlas>, un usuario de base de datos, permite tu IP en *Network Access* y copia la cadena de conexión.
   - **Local:** instala MongoDB Community Server y usa `mongodb://127.0.0.1:27017/playnett`.
4. Copia `.env.example` como `.env` y llena `MONGODB_URI` y `JWT_SECRET`.
5. Instala las dependencias, llena el catálogo y arranca:

   ```bash
   npm install
   npm run seed     # inserta los videojuegos y reseñas de ejemplo
   npm run dev      # http://localhost:3000
   ```

> La página no funciona abriendo `index.html` con doble clic: tiene que abrirse desde `http://localhost:3000` para poder hablar con la API.

## Despliegue en Vercel

El repositorio está vinculado a Vercel: cada `git push` a la rama `main` publica una nueva versión en <https://playnett.vercel.app>.

- `public/` lo sirve Vercel directamente desde su CDN.
- `api/index.js` es la Vercel Function que ejecuta la app de Express; `vercel.json` le manda todas las rutas `/api/...`.
- Variables de entorno configuradas en Vercel: `MONGODB_URI`, `JWT_SECRET` y `MODO_DEMO`.
- En MongoDB Atlas, *Network Access* permite `0.0.0.0/0`, porque Vercel no tiene una IP fija.

## Base de datos (MongoDB)

| Colección     | Contenido |
|---------------|-----------|
| `videojuegos` | Catálogo: título, categoría, plataformas, precio, oferta (descuento y fechas), imágenes, requisitos |
| `usuarios`    | Cuentas con contraseña cifrada (bcrypt), favoritos y biblioteca (embebida) |
| `pedidos`     | Compras pagadas: desglose de IVA, método de pago (sin datos de tarjeta), código de activación |
| `resenas`     | Reseñas de jugadores (una por usuario y juego) |

Los filtros, la búsqueda, el orden y la paginación del catálogo se resuelven en la base de datos con un *aggregation pipeline* (`$match`, `$addFields`, `$facet`).

## Pruebas

```bash
npm test                          # API: 45 pruebas agrupadas por pantalla
npx playwright install chromium   # solo la primera vez
npm run test:navegador            # navegador: recorre las 11 pantallas como un usuario (85 verificaciones)
```

Las dos usan bases de datos temporales en el mismo cluster (`playnett_pruebas`, `playnett_navegador`) y las borran al terminar.

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/videojuegos` | Catálogo (`q`, `categoria`, `precio`, `oferta`, `orden`, `pagina`, `limite`) |
| GET | `/api/videojuegos/categorias` | Número de juegos por categoría |
| GET | `/api/videojuegos/:id` | Detalle de un juego |
| GET/POST | `/api/videojuegos/:id/resenas` | Reseñas / escribir la tuya |
| POST | `/api/auth/registro` | Crear cuenta |
| POST | `/api/auth/login` | Iniciar sesión (cookie httpOnly con JWT) |
| POST | `/api/auth/logout` | Cerrar sesión |
| GET | `/api/auth/yo` | Usuario de la sesión actual |
| GET | `/api/auth/disponible` | ¿Nombre de usuario / correo libres? |
| GET | `/api/auth/verificar?token=` | Enlace de verificación del correo |
| POST | `/api/auth/recuperar` | Enviar enlace para restablecer contraseña |
| POST | `/api/auth/restablecer` | Crear nueva contraseña |
| POST | `/api/auth/google` | Entrar / registrarse con Google |
| GET | `/api/favoritos` | Favoritos del usuario |
| GET | `/api/favoritos/avisos` | Favoritos que entraron en oferta |
| POST/DELETE | `/api/favoritos/:id` | Agregar / quitar de favoritos |
| POST | `/api/compras/resumen` | Resumen con descuento, código e IVA |
| POST | `/api/compras` | Confirmar pago |
| GET | `/api/compras` | Historial de compras |
| GET | `/api/biblioteca` | Juegos del usuario y unidades de disco |
| POST | `/api/biblioteca/:id` | Obtener juego gratis |
| POST | `/api/biblioteca/:id/verificar-espacio` | Verificar espacio antes de instalar |
| PUT/DELETE | `/api/biblioteca/:id/instalacion` | Instalar / desinstalar |
| PATCH | `/api/perfil` | Cambiar nombre de usuario y foto |
| PUT | `/api/perfil/contrasena` | Cambiar contraseña |

## Estructura

```
api/
  index.js             entrada para Vercel (Vercel Function con la app de Express)
backend/
  server.js            arranca el servidor en local
  app.js               app Express (API + archivos de public/)
  db.js                conexión a MongoDB
  seed.js              datos iniciales del catálogo
  config/tienda.js     IVA, códigos promo, unidades de disco, reglas de validación
  banco.js             pasarela de pago simulada
  correo.js            envío de correos (consola / modo demo)
  middleware/auth.js   sesión con JWT
  models/              esquemas de Mongoose (Videojuego, Usuario, Pedido, Resena)
  routes/              rutas de la API
public/                todo lo que ve el navegador
  index.html, script.js, styles.css
  js/                  una vista por pantalla (detalle, favoritos, ofertas, compra, biblioteca, perfil) + router
  components/          inicio de sesión / registro / recuperar contraseña
  img/                 portadas
tests/                 pruebas de la API y del navegador
docs/diagramas/        diagramas de clases, casos de uso y flujo
vercel.json            reglas de Vercel (rutas /api)
.env.example           variables de entorno de ejemplo
```
