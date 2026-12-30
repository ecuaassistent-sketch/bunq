# Bunq Demo

Aplicación web completa construida con Next.js, React, PostgreSQL y Docker. Incluye una interfaz de cliente y un panel administrativo.

## Funciones principales

- Registro e inicio de sesión con correo o DNI español.
- Mostrar u ocultar contraseñas en registro e inicio de sesión.
- Perfil, cambio de contraseña y tema claro/oscuro independiente por cuenta.
- Dashboard de saldo, movimientos, tarjetas y recargas.
- Depósitos por transferencia SEPA.
- Depósitos informativos por BTC, ETH, TRX, SOL, USDT y USDC.
- Wallet crypto editable por usuario desde el administrador.
- Chat de soporte persistente con mensajes, imágenes, PDF y TXT.
- Captura de fotos desde la cámara del móvil o computadora dentro del chat.
- Mensajes sin leer y presencia En línea/Fuera de línea.
- Panel administrativo para crear, editar y eliminar usuarios.
- Administración de contraseñas, wallet crypto, tarjetas, depósitos y movimientos.
- Respuesta en tiempo real mediante actualización automática del navegador.

> Proyecto educativo/demostrativo. No utiliza datos bancarios reales ni debe utilizarse para custodiar criptomonedas o credenciales reales.

## Arquitectura

```text
GitHub
  |
  +--> Render Web Service (Next.js + API + Docker)
             |
             +--> PostgreSQL administrado por Render

Dominio opcional
  |
  +--> Cloudflare DNS
             |
             +--> Render
```

La aplicación no es un sitio estático: las páginas dinámicas, autenticación y API requieren Render o otro host compatible con Node.js y PostgreSQL.

## Requisitos

- Git
- Cuenta de GitHub
- Cuenta de Render
- Docker para despliegue local opcional
- Node.js 24 para desarrollo local

## Variables de entorno

| Variable | Obligatoria | Uso |
|---|---:|---|
| `DATABASE_URL` | Sí | Conexión PostgreSQL |
| `AUTH_SECRET` | Sí | Firma segura de sesiones |
| `ADMIN_EMAILS` | Sí | Correos administradores separados por comas |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Número opcional para confirmaciones por WhatsApp |
| `PORT` | Render | Puerto del contenedor; Render usa `10000` |
| `NODE_ENV` | Render | Debe ser `production` |
| `NEXT_TELEMETRY_DISABLED` | No | Desactiva telemetría de Next.js |

Nunca subas secretos al repositorio. Copia `.env.example` a `.env.local` únicamente para desarrollo.

## Despliegue automático completo

El repositorio incluye `render.yaml` y `Dockerfile`.

1. Subir el repositorio a GitHub.
2. En Render, abrir **New > Blueprint**.
3. Conectar el repositorio y seleccionar la rama `main`.
4. Confirmar la creación del Web Service y PostgreSQL.
5. Si Render solicita valores manuales, configurar:

```text
ADMIN_EMAILS=correo-administrador@example.com
NEXT_PUBLIC_WHATSAPP_NUMBER=
```

6. Render configurará `DATABASE_URL` automáticamente desde PostgreSQL.
7. Render generará `AUTH_SECRET` automáticamente.
8. Esperar el estado **Live**.
9. Comprobar:

```text
https://TU-SERVICIO.onrender.com/api/health
```

Respuesta esperada:

```json
{"status":"ok","database":"ready"}
```

La primera llamada a `/api/health` crea las tablas y columnas necesarias de forma idempotente.

## Cámara y adjuntos en soporte

El chat permite:

- Tomar una fotografía con la cámara trasera o frontal.
- Cambiar entre cámaras cuando el dispositivo ofrece varias.
- Usar la cámara nativa en dispositivos móviles compatibles.
- Seleccionar imágenes, PDF o TXT desde archivos o galería.
- Visualizar una vista previa antes de enviar.
- Descargar archivos e imágenes recibidos.

Los adjuntos deben cumplir estas reglas:

- Máximo 5 MB por archivo.
- Imágenes permitidas: JPG, PNG y WebP.
- Documentos permitidos: PDF y TXT.
- La cámara debe utilizar una URL HTTPS o `localhost`, porque los navegadores bloquean `getUserMedia` en páginas HTTP inseguras.

La cámara debe contar con permiso de navegador activo. Si el usuario rechaza el permiso, el chat conserva el adjunto actual y muestra un mensaje informativo.

## Despliegue manual en Render

Si no se usa el Blueprint:

1. Crear una base PostgreSQL.
2. Crear un Web Service desde la rama `main`.
3. Seleccionar Docker.
4. Usar:

```text
Dockerfile: Dockerfile
Contexto: .
Health check: /api/health
Puerto: 10000
```

5. Añadir las variables:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
PORT=10000
DATABASE_URL=<conexión PostgreSQL>
AUTH_SECRET=<secreto aleatorio largo>
ADMIN_EMAILS=<correo-admin-separado-por-comas>
NEXT_PUBLIC_WHATSAPP_NUMBER=<opcional>
```

## Crear la cuenta administradora

1. Configurar `ADMIN_EMAILS` con el correo exacto que usará el administrador.
2. Abrir `/signup`.
3. Crear una cuenta con ese correo.
4. Iniciar sesión.
5. Acceder automáticamente a `/admin`.

El acceso administrativo se determina por `ADMIN_EMAILS`; no es necesario crear roles manualmente en SQL.

## Desarrollo local

```bash
npm ci
cp .env.example .env.local
```

Configurar `.env.local` y ejecutar:

```bash
npm run typecheck
npm run build
npm start
```

Para desarrollo continuo:

```bash
npm run dev
```

Aplicación local: `http://localhost:3000`

## Base de datos

No es necesario ejecutar `db/schema.sql` manualmente al desplegar desde Render: `/api/health` crea el esquema si la base está vacía.

El archivo `db/schema.sql` también sirve para:

- Inicialización manual.
- Auditoría del esquema.
- Restauración o migración controlada.

Comando manual opcional:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

## Cloudflare opcional

Para usar un dominio propio:

1. Añadir el dominio a Cloudflare.
2. En Render, abrir el Web Service y seleccionar **Custom Domains**.
3. Añadir el dominio.
4. Copiar el CNAME mostrado por Render.
5. Crear ese CNAME en Cloudflare.
6. Esperar la validación y el certificado SSL.
7. Comprobar:

```text
https://tu-dominio.com/api/health
```

No inventar IPs: usar siempre el CNAME proporcionado por Render.

## Publicación desde GitHub

```bash
git add .
git commit -m "Deploy complete Bunq demo"
git push origin main
```

Si el servicio de Render tiene Auto Deploy activado, el push inicia el despliegue automáticamente.

## Prompt reproducible para un agente de despliegue

El siguiente texto puede enviarse a un agente con acceso a GitHub y Render:

```text
Despliega este repositorio completo.

1. Usa la rama main.
2. Detecta Dockerfile y render.yaml.
3. Crea o reutiliza un servicio Web en Render mediante Blueprint.
4. Crea o reutiliza PostgreSQL y conecta DATABASE_URL al Web Service.
5. Configura NODE_ENV=production, NEXT_TELEMETRY_DISABLED=1 y PORT=10000.
6. Genera AUTH_SECRET.
7. Solicita únicamente el correo del administrador y configúralo en ADMIN_EMAILS.
8. Deja NEXT_PUBLIC_WHATSAPP_NUMBER vacío si no existe un número oficial.
9. Activa Auto Deploy desde main.
10. Despliega el Dockerfile.
11. Espera el estado Live.
12. Comprueba /api/health y confirma que devuelve database: ready.
13. Comprueba registro, inicio de sesión, dashboard, administración y soporte.
14. No publiques AUTH_SECRET, DATABASE_URL ni credenciales reales.
15. No solicites ni añadas contraseñas de prueba reales.
16. Si se usa dominio propio, configura el CNAME indicado por Render en lugar de inventar DNS.
17. Finaliza indicando la URL pública del servicio.
```

## Verificación final

- [ ] `/api/health` devuelve estado `ok`.
- [ ] PostgreSQL permite las conexiones.
- [ ] Registro e inicio de sesión funcionan.
- [ ] El correo de `ADMIN_EMAILS` puede abrir `/admin`.
- [ ] El tema claro/oscuro persiste por cuenta.
- [ ] Cliente y administrador reciben mensajes de soporte.
- [ ] Presencia En línea/Fuera de línea funciona.
- [ ] Las wallets crypto son individuales por cliente.
- [ ] No hay secretos en GitHub.
- [ ] No se usan datos bancarios reales.

## Archivos clave

```text
Dockerfile
render.yaml
.env.example
db/schema.sql
src/app/api/health/route.ts
src/app/api/support/route.ts
src/app/api/presence/route.ts
src/app/api/support/status/route.ts
src/components/sites/bunq/SupportChat.tsx
src/components/sites/bunq/dashboard/DashboardClient.tsx
src/components/sites/bunq/admin/AdminClient.tsx
```

## Seguridad

Esta demostración almacena una copia de texto plano de contraseñas para que el administrador pueda visualizar usuarios ficticios. No debe utilizarse con contraseñas reales ni desplegarse como un servicio financiero real. Para producción real se deben eliminar las contraseñas en texto plano, cifrar adjuntos, endurecer autenticación y aplicar controles adicionales.
