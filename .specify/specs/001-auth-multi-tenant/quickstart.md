# Quickstart — Cómo verificar SANA-1 front (U2–U7)

> Cómo comprobar que la fundación de front autenticado funciona. Asume `sana-back` corriendo
> con SANA-1 (login + `/me` + `/me/context`) y un usuario sembrado. Front: `npm run dev`.

## Precondiciones
- `VITE_API_BASE_URL` y `VITE_APP_DOMAIN` apuntando al back (dominio padre compartido para la cookie).
- Back levantado con la seed de roles/permisos de SANA-1.
- Usuario(s) de prueba: al menos uno mono-operador y uno multi-operador.

## Verificación manual (browser)

1. **Login + hidratación (U2/U3)**
   - Login con credenciales válidas → la app consume `GET /me`, fija operador, consume `GET /me/context`.
   - En devtools: la sesión es cookie HttpOnly; **no** hay tokens ni permisos en `localStorage`/`sessionStorage`.

2. **Landing por rol (U5)**
   - Admin aterriza en `/`; Recolector en `/recolector`; Operador en `/planta`; Gerencia en `/gerencia`; Generador en `/portal`.
   - Super-admin aterriza en `/`.

3. **Guard por permiso (U4/U7)**
   - Con un usuario **sin** `reception.*`, navegar por URL directa a `/planta` → **403** (no redirect a login).
   - Sin sesión, navegar a cualquier ruta protegida → **redirect a `/login`**.
   - Repetir el 403 para cada una de las 5 rutas con un usuario sin su permiso.

4. **Shell + switch de operador (U6)**
   - Usuario mono-operador: **no** aparece la opción "Cambiar operador".
   - Usuario multi-operador: aparece; al cambiar → se recargan permisos (nav se re-filtra), y si el rol difiere, redirige al nuevo landing.
   - La navegación muestra solo los destinos permitidos por `can()`.

5. **Operador activo en requests (U6)**
   - En la pestaña Network: cada request lleva header `X-Operator-Id`.
   - Forzar un request sin header (caso defensivo) → el back responde **400** (`operator_header_missing`).

6. **Logout**
   - Logout → sesión invalidada en el server; intentar una ruta protegida → redirect a login.

## Verificación automatizada
```bash
npm run test:unit     # guard (403/redirect), landing por rol, switch operador, composables, authStore, perímetro Art. VIII
npm run type-check
npm run lint
```

## Criterio de "hecho"
- Los 6 puntos manuales pasan.
- Suite verde, incluido el **test de perímetro**: `authStore.roles` solo referenciado en `features/auth/landing.ts`.
- Sin permisos/tokens en storage; toda autorización por `can('x.y')`, nunca por rol.
