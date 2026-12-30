# bunq demo — despliegue en Render y Cloudflare

Este repositorio contiene una aplicación **Next.js 16** con frontend, rutas API, autenticación y PostgreSQL en el mismo proyecto. Por esa razón, el despliegue recomendado es:

```text
Cloudflare DNS / dominio / HTTPS
                ↓
Render Web Service (aplicación Next.js completa)
                ↓
PostgreSQL administrado o PostgreSQL externo
```

No se debe subir este proyecto como un sitio estático de Cloudflare Pages esperando que sus rutas `/api` funcionen allí. Cloudflare se utiliza delante de Render para el dominio, DNS, HTTPS y protección. Render ejecuta el backend y también sirve las páginas de Next.js.

> Esta aplicación es una demostración visual y educativa. No debe utilizarse como banca real ni con contraseñas, tarjetas, CVV, IBAN o datos personales reales. Esta demo conserva contraseñas en texto plano para mostrarlas en el panel de administración; es inseguro para producción real.

## 1. Archivos y requisitos

- Node.js 24 o una imagen Docker compatible.
- PostgreSQL 17 o una versión compatible con `pg`.
- Una cuenta de GitHub.
- Una cuenta de Render.
- Una cuenta de Cloudflare si se quiere usar un dominio propio.

El repositorio incluye `Dockerfile`, `render.yaml`, `db/schema.sql` y `.env.example`. No incluye `node_modules`, `.env.local` ni credenciales.

## 2. Variables de entorno

En desarrollo, copia `.env.example` como `.env.local` y completa los valores:

```bash
cp .env.example .env.local
```

Variables necesarias:

| Variable | Uso |
|---|---|
| `DATABASE_URL` | URL privada de PostgreSQL |
| `AUTH_SECRET` | Secreto para firmar las sesiones |
| `ADMIN_EMAILS` | Correos autorizados para el panel de administración, separados por comas |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número opcional mostrado por la aplicación |
| `PORT` | Render lo proporciona; el valor recomendado es `10000` |

El correo administrador inicial está configurado como ejemplo en `ADMIN_EMAILS=admin@example.com`. La contraseña no está guardada en este repositorio. Debe establecerse directamente en la aplicación y nunca en el README, GitHub o el ZIP.

## 3. Base de datos

`db/schema.sql` crea las tablas necesarias en una base PostgreSQL vacía. Esta demo conserva `password_hash` y también `password_plain` porque el panel muestra las contraseñas al administrador. No uses credenciales reales ni reutilices esta configuración en una aplicación financiera real.

En producción:

1. Crea una base PostgreSQL administrada o utiliza una base externa confiable.
2. Copia su URL de conexión en Render como `DATABASE_URL`.
3. Ejecuta `db/schema.sql` una sola vez en esa base vacía.
4. No expongas el puerto PostgreSQL públicamente.
5. No uses datos reales de clientes, tarjetas, CVV, IBAN o cuentas bancarias.

Si la base ya tiene datos creados con una versión anterior, respáldala antes de aplicar el esquema actualizado.

## 4. Probar localmente

Instala dependencias y verifica el proyecto:

```bash
npm ci
npm run lint
npm run typecheck
npm run build
npm start
```

Abre `http://localhost:3000`. El endpoint de salud debe responder en `/api/health` con un JSON parecido a:

```json
{"status":"ok"}
```

## 5. Subir a GitHub

Antes de hacer commit, comprobar que no aparezcan secretos:

```bash
git status --short
```

No subas `.env.local`, `.env`, contraseñas, tokens, llaves privadas, respaldos SQL con datos reales ni `node_modules`.

```bash
git add .
git commit -m "Preparar despliegue en Render y Cloudflare"
git push origin main
```

## 6. Desplegar la aplicación completa en Render

### Opción recomendada: usar `render.yaml`

1. Entra a Render y selecciona **New → Blueprint**.
2. Conecta el repositorio de GitHub.
3. Render leerá `render.yaml` y creará el Web Service.
4. Revisa el plan antes de confirmar.
5. En **Environment**, verifica `DATABASE_URL`, `AUTH_SECRET` y `ADMIN_EMAILS`.
6. Introduce `DATABASE_URL` directamente en Render; no la pegues en el chat ni en GitHub.
7. Pulsa **Deploy**.

### Opción manual

1. Selecciona **New → Web Service**.
2. Conecta este repositorio y la rama `main`.
3. Selecciona **Docker**.
4. Usa `Dockerfile` como Dockerfile y `.` como contexto.
5. Configura estas variables desde **Environment**:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
PORT=10000
DATABASE_URL=<URL PRIVADA DE POSTGRESQL>
AUTH_SECRET=<SECRETO GENERADO POR RENDER>
ADMIN_EMAILS=admin@example.com
NEXT_PUBLIC_WHATSAPP_NUMBER=<OPCIONAL>
```

6. Configura el health check como `/api/health`.
7. Despliega y espera el estado **Live**.

Render asignará una URL similar a `https://bunq-web.onrender.com`.

## 7. Configurar Cloudflare delante de Render

### Con dominio propio

1. Agrega tu dominio a Cloudflare.
2. En Render abre el Web Service → **Settings → Custom Domains**.
3. Agrega el dominio, por ejemplo `app.tudominio.com`.
4. Render mostrará el destino CNAME de verificación.
5. En Cloudflare → **DNS**, crea el CNAME que Render indique.
6. Espera a que Render valide el dominio y emita el certificado.
7. En Cloudflare establece el modo SSL/TLS en **Full** o el modo recomendado por Render.
8. Prueba `https://app.tudominio.com` y `https://app.tudominio.com/api/health`.

No inventes una IP de Render ni crees un registro A hacia una dirección desconocida. Usa el CNAME que muestre Render.

### Sin dominio propio

Puedes utilizar temporalmente la dirección `onrender.com`. Cloudflare no es obligatorio para probar el servicio, aunque sí es recomendable para usar un dominio propio, DNS y controles adicionales.

## 8. Crear la cuenta administradora

1. Configura `ADMIN_EMAILS=admin@example.com` en Render.
2. Abre la página de registro de la aplicación.
3. Registra la cuenta usando exactamente el correo configurado.
4. Define una contraseña nueva y única directamente en la página.
5. Inicia sesión. El sistema reconocerá ese correo como administrador.

No uses la contraseña que fue compartida en el chat. Si ya se utilizó en otro lugar, cámbiala.

## 9. Verificación final

- [ ] Render muestra el servicio como **Live**.
- [ ] `/api/health` devuelve `{"status":"ok"}`.
- [ ] La página abre mediante HTTPS.
- [ ] Registro e inicio de sesión funcionan.
- [ ] El correo de `ADMIN_EMAILS` entra al panel de administración.
- [ ] Crear, consultar y modificar datos funciona.
- [ ] No aparecen llamadas a `localhost` en la consola del navegador.
- [ ] `DATABASE_URL` y `AUTH_SECRET` no están en GitHub.
- [ ] La base no tiene un puerto público innecesario.
- [ ] No se utilizan datos bancarios o contraseñas reales.

## 10. Problemas frecuentes

| Problema | Solución |
|---|---|
| Render no detecta el servicio | Revisa los logs del Dockerfile y que `npm run build` funcione localmente. |
| Error de conexión a PostgreSQL | Verifica `DATABASE_URL`, TLS y que la base permita conexiones desde Render. |
| Error `Falta AUTH_SECRET` | Crea `AUTH_SECRET` en Render y vuelve a desplegar. |
| El panel no aparece | El correo de la cuenta debe coincidir exactamente con `ADMIN_EMAILS`. |
| Error de dominio | Usa el CNAME exacto de Render y espera la validación DNS. |
| Datos desaparecen | Usa PostgreSQL administrado; no guardes datos persistentes en el filesystem del Web Service. |
| El primer acceso tarda | En planes gratuitos Render puede suspender el servicio cuando permanece inactivo. |

## Estructura de despliegue

```text
.
├── Dockerfile
├── render.yaml
├── .env.example
├── db/schema.sql
├── package.json
├── package-lock.json
├── public/
└── src/
    └── app/api/health/route.ts
```
