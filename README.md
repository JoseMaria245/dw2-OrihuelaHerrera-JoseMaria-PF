# Casa Nativa — tienda SPA

Tienda de ejemplo para una marca ficticia de diseño artesanal boliviano. Vue 3, Vite, Vue Router y Axios; la API de ejemplo usa JSON Server. Sustituye marca, textos, productos e imágenes por los de tu organización.

## Desarrollo

Requiere Node.js 18+ y npm. En PowerShell de Windows, usa `npm.cmd` (en otras terminales, `npm`). En una terminal, desde esta carpeta:

```bash
npm.cmd install
npm.cmd run api
```

En otra terminal, también en `proyecto-final/`:

```bash
npm.cmd run dev
```

JSON Server sirve los productos desde `db.json` en `http://localhost:3001/products`. Mantén ambas terminales activas. Para cambiar la URL, copia `.env.example` como `.env` y ajusta `VITE_API_URL`. La app muestra un error real cuando no conecta; no inventa un catálogo de respaldo.

## Funcionalidades

- Inicio, catálogo, detalles, historia y contacto mediante Vue Router.
- API Axios separada, carga y errores visibles; búsqueda, filtros y tarjetas dinámicas.
- Carrito lateral persistido en LocalStorage, cantidades, eliminación, coste de envío, progreso gratuito desde Bs 600 y totales con `reduce()`.
- Modal de confirmación, toast con autocierre a 4 s, tabs animadas, switch, carrusel snap y formulario validado.
- Formulario de contacto guarda copia local: no hay servicio de correo/backend conectado y la interfaz lo aclara.

## Publicar

1. Publica primero JSON Server u otra API compatible con HTTPS. No uses localhost en producción; define `VITE_API_URL` antes de compilar. Un hosting estático no ejecuta JSON Server: despliega el backend por separado y considera una base gestionada si necesitas persistencia.
2. En Netlify usa `npm.cmd run build` en PowerShell (o `npm run build` en otras terminales), carpeta `dist`; `netlify.toml` contiene el fallback de SPA.
3. En Vercel configura output `dist` y rewrite SPA. Para GitHub Pages configura `base` de Vite según el repositorio y un fallback compatible o Vue Router en hash mode.

Adapta `db.json` manteniendo campos `id`, `name`, `category`, `price`, `description`, `image`, `tag`, `featured`. Cambia las URL de ejemplo de correo y redes. Conecta el checkout a un backend antes de aceptar pedidos.
