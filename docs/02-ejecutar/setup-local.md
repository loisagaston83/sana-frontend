# Setup local de desarrollo — sana-front

> **Alcance:** este documento cubre el setup del frontend (Vue 3 +
> Vite). Para el backend ver
> `sana-back/docs/02-ejecutar/setup-local.md`. Algunas secciones de
> troubleshooting comunes a Windows están referenciadas al setup-local
> del back para evitar duplicación.

## 1. Stack local requerido

- **Node** `>=22.12.0` (pineado en `.nvmrc`, ADR-0010)
- **npm** (incluido con Node 22)
- **Git**
- **Editor recomendado:** VSCode + extensiones `Vue.volar` y
  `vitest.explorer` (ya configurado en `.vscode/extensions.json`)
- **Antivirus:** configurar exclusión del directorio del proyecto
  **antes** del primer `npm install`. Detalle del problema y
  procedimiento en §5.1. Sospechosos habituales en Windows: AVG,
  Avast, McAfee, Kaspersky, Bitdefender, ESET. Defender solo suele
  ser manejable; combinado con un segundo AV es problema.

## 2. Configuración inicial (paso a paso)

### 2.1 Clonar el repositorio

```powershell
git clone <url-del-repo>
cd sana-front
```

Mientras no exista repo remoto (bloqueado por P2 — definición de
cliente firmante), copiar la carpeta `sana-gaston/sana-front/` desde
el origen del training.

### 2.2 Alinear versión de Node

```powershell
nvm use
node --version  # debe devolver v22.12.0 o superior
```

`nvm use` sin argumentos lee `.nvmrc` (contiene `22.12.0`). Si nvm
reporta que la versión no está instalada:

```powershell
nvm install 22.12.0
nvm use 22.12.0
```

Si `nvm use` no persiste entre terminales nuevas, ver §5.4.

### 2.3 Instalar dependencias

```powershell
npm install
```

Si el comando se cuelga sin progreso por varios minutos, ver §5.1
(antivirus). Si completa sin errores visibles pero `npm run dev`
falla con `Cannot find module '@rolldown/binding-win32-x64-msvc'`,
ver §5.2 (Node desalineado).

Para ver progreso en vivo:

```powershell
npm install --verbose
```

### 2.4 Configurar el archivo hosts de Windows

Ver `sana-back/docs/02-ejecutar/setup-local.md` §2.4. La entrada
`sanafront.local` debe agregarse aunque no instales el backend — se
usará cuando se aplique el commit E.2 del bootstrap (configura
`server.host: 'sanafront.local'` en `vite.config.ts`). Hasta entonces,
el dev server se sirve en `http://localhost:5173` (ver §3).

### 2.5 Configurar variables de entorno

**Pendiente.** El archivo `.env.example` se crea en el commit D del
bootstrap del front. Esta sección se completará en ese commit.

Tracking: V4 sección 3.3 (pipeline de commits del bootstrap Vue real).

## 3. Verificación final del setup

### 3.1 Versión de Node

```powershell
node --version
```

Debe devolver `v22.12.0` o superior.

### 3.2 Dev server arranca

```powershell
npm run dev
```

Vite 8 arranca típicamente en menos de 500ms en el primer arranque y
menos de 200ms en arranques siguientes con caché. Output esperado:

```
VITE v8.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

### 3.3 HomeView renderiza con Tailwind aplicado

Abrir `http://localhost:5173` en el navegador. Debe mostrar:

- Título **SANA** grande y en negrita (clase `text-2xl font-bold`
  aplicada).
- Texto "Cargando..." en gris (clase `text-gray-600` aplicada).
- Padding alrededor del bloque (clase `p-8` aplicada).

Si el texto aparece sin estilos, Tailwind 4 no procesó. Verificar que
`@tailwindcss/vite` está activo en `vite.config.ts` y que
`src/assets/main.css` tiene la directive `@theme`.

### 3.4 data-test marker presente

Abrir DevTools del navegador → Elements → confirmar que el `<main>`
de la página tiene `data-test="home-view"`. Es el selector de test que
usa Vitest según constitución sección VII.

### 3.5 Type-check sin errores

```powershell
npm run type-check
```

Debe terminar sin errores de TypeScript.

**Nota:** una vez aplicado el commit E.2 del bootstrap, la URL de
verificación pasa de `http://localhost:5173` a
`http://sanafront.local:5173` (Vite con `server.host` configurado).

## 4. Notas operativas

### 4.1 Comandos frecuentes

```powershell
npm run dev          # dev server con HMR
npm run build        # build de producción
npm run preview      # servir el build local
npm run test:unit    # tests con Vitest
npm run type-check   # vue-tsc sin emitir
npm run lint         # ESLint (pendiente config — commit D.5)
```

### 4.2 Logs de Vite

Por defecto Vite escribe a stdout del proceso `npm run dev`. Para más
verbosidad:

```powershell
npm run dev -- --debug
```

### 4.3 Quirk de PowerShell con paths

Ver `sana-back/docs/02-ejecutar/setup-local.md` §4.3. Aplica
idénticamente al front cuando se invocan binarios con path absoluto
entre comillas.

### 4.4 Commits con caracteres especiales

Usar `git commit -F archivo-mensaje.txt` para mensajes que contengan
comillas, backticks, separadores Unicode o cualquier caracter que
PowerShell pueda re-parsear. NO usar `git commit -m "$(cat <<EOF
... EOF)"`: el patrón corrompe escapes (heredoc + sustitución de
comando deja `\"` literales en el body del commit).

Patrón validado en V4 sección 2.4 y reaplicado en sesión 5.

## 5. Troubleshooting

### 5.1 `npm install` cuelga sin progreso

**Síntoma:** el comando `npm install` no produce output por varios
minutos. No genera `node_modules/` ni `package-lock.json`. Pueden
aparecer procesos `node` zombies (ver §5.3).

**Causa más probable:** antivirus en tiempo real escaneando cada
archivo escrito en `node_modules/`. Algunos AV bloquean directamente
los archivos `.node` (bindings nativos) tratándolos como ejecutables
sospechosos.

**Resolución:**

1. Matar procesos `node` zombie:

   ```powershell
   Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

2. Agregar exclusión del directorio del proyecto en el AV activo
   (sección "exclusiones" o "exceptions" del escaneo en tiempo real).
   Path a excluir: el directorio raíz de `sana-front/`.

3. Si hay más de un AV instalado, desinstalar los redundantes. Dos AV
   simultáneos compiten por los mismos archivos y multiplican el
   problema. Mantener uno solo.

4. Reinstalar manualmente desde PowerShell con flag verbose para ver
   progreso en vivo. Ejecutar fuera de cualquier IDE/agente:

   ```powershell
   cd C:\ruta\a\sana-front
   npm install --verbose
   ```

**Si el cuelgue persiste tras las exclusiones:** revisar si el error
es realmente §5.2 (binding nativo faltante por Node desalineado), que
da síntomas distintos pero se confunde.

### 5.2 `Cannot find module '@rolldown/binding-win32-x64-msvc'`

**Síntoma:** `npm install` reporta "added N packages" sin errores
visibles, solo un warning `EBADENGINE` fácil de pasar por alto. Al
ejecutar `npm run dev`, Vite falla con:

```
Error: Cannot find module '@rolldown/binding-win32-x64-msvc'
```

**Causa raíz:** la versión de Node activa está por debajo del mínimo
declarado en `package.json` (`engines.node: ^20.19.0 || >=22.12.0`).
npm omite silenciosamente las optional deps de bindings nativos
cuando `engines` no se cumple, en lugar de fallar.

**Resolución:**

1. Verificar versión activa:

   ```powershell
   node --version
   ```

   Debe ser `v22.12.0` o superior.

2. Si es menor, alinear con `.nvmrc`:

   ```powershell
   nvm use
   node --version  # confirmar v22.12.0
   ```

3. Clean install (los `node_modules/` previos están corruptos):

   ```powershell
   Remove-Item -Recurse -Force node_modules
   Remove-Item -Force package-lock.json
   npm install
   ```

**Workarounds que NO resuelven el problema:**

- `npm install --include=optional` — no fuerza la instalación si
  `engines` no se cumple.
- `npm install --force` — sobreescribe pero el binding sigue sin
  matchear.
- Instalar el binding standalone con `--no-save` — instala pero
  Rolldown/Vite no lo resuelve.

El único fix real es alinear Node con `engines.node`. ADR-0010
documenta esta decisión.

### 5.3 Procesos `node` zombie tras cuelgues

**Síntoma:** múltiples procesos `node` quedan vivos tras cancelar un
`npm install` colgado. Bloquean futuros installs y consumen memoria.

**Resolución:**

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

Verificar que quedaron limpios:

```powershell
Get-Process node -ErrorAction SilentlyContinue
```

Sin output = sin procesos `node` activos. Listo para reintentar el
install.

### 5.4 `nvm use` no persiste entre terminales nuevas

**Síntoma:** después de `nvm use 22.12.0`, abrir una terminal nueva
revierte a la versión anterior. `nvm current` confirma el cambio en
la terminal donde se ejecutó, pero no en otras.

**Causa:** `nvm use` (nvm-windows) configura la versión activa solo
para la sesión actual. No persiste como default del sistema.

**Resolución:** fijar default a nivel sistema:

```powershell
nvm alias default 22.12.0
```

Verificar:

```powershell
nvm list  # debe mostrar 22.12.0 marcado como default
```

Para repos con `.nvmrc`, `nvm use` (sin argumento) lee el archivo y
activa la versión correcta. Si trabajás con varios repos en versiones
distintas, `nvm use` por repo es la práctica recomendada sobre cambiar
el default global.

### 5.5 Fix de "dubious ownership" en Git

Ver `sana-back/docs/02-ejecutar/setup-local.md` §5.2. Adaptar el path
al directorio del front:

```powershell
takeown /F "C:\ruta\a\sana-front" /R /D Y
icacls "C:\ruta\a\sana-front" /grant "${env:USERNAME}:(OI)(CI)F" /T
```
