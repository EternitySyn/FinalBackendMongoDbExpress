# Trabajo-Practico-Nico

API REST construida con **Express** y **MongoDB** que implementa autenticación con **JWT**, validación de datos con **Zod**, sistema de roles y sigue el patrón de arquitectura **MVC**. Permite gestionar Juegos asociados a un usuario autenticado.

---

## Tecnologías utilizadas

- Node.js + Express
- MongoDB + Mongoose
- JSON Web Tokens (jsonwebtoken)
- bcryptjs
- Zod
- dotenv
- cors
- express-rate-limit

---

## Estructura del proyecto

```
├── config/
│   └── mongoDbConnection.js
├── controllers/
│   ├── authControllers.js
│   └── gameControllers.js
├── middlewares/
│   ├── authMiddleware.js
│   ├── limiterMiddleware.js
│   ├── roleMiddleware.js
│   └── validate.js
├── models/
│   ├── UserModel.js
│   └── GameModel.js
├── routes/
│   ├── authRouter.js
│   └── gameRouter.js
├── schemas/
│   ├── auth.schema.js
│   └── game.schema.js
├── .env
├── .env.example
├── app.js
└── README.md
```

---

## Validación con Zod

Todos los endpoints que reciben datos en el body o parámetros de URL son validados con **Zod** antes de llegar al controller. La validación está centralizada en un middleware genérico (`middlewares/validate.js`) que recibe un schema y la fuente a validar (`body`, `params`, `query`).

Si la validación falla, la API responde con `400 Bad Request` y el mensaje de error específico del campo:

```json
{
  "success": false,
  "error": "name is required"
}
```

Los schemas viven en la carpeta `schemas/` separados por entidad:

- `auth.schema.js` → valida `register` y `login`
- `game.schema.js` → valida `createGame`, `updateGame` y el `:id` de los params

---

## Sistema de roles

Los usuarios pueden tener dos roles: `user` (por defecto) y `admin`.

### Asignación del rol admin

El rol `admin` se asigna automáticamente en el registro si el email del nuevo usuario coincide con la variable de entorno `ADMIN_EMAIL`. No es necesario (ni posible) enviar el rol en el body: el servidor lo determina internamente.

```
ADMIN_EMAIL=admin@tudominio.com
```

Cualquier otro email registrado recibe el rol `user` por defecto.

### Verificación del rol

El rol queda incluido en el payload del JWT al momento del registro o login:

```json
{
  "id": "664f1a2b3c4d5e6f7a8b9c0d",
  "username": "eternity",
  "email": "admin@tudominio.com",
  "role": "admin"
}
```

Los endpoints protegidos por rol usan el middleware `requireRole`, que lee `req.userLogged.role` (ya decodificado por `authMiddleware`) y responde con `403 Forbidden` si el rol no es suficiente.

---

## Rate Limiting

El endpoint `POST /auth/login` tiene protección contra fuerza bruta: máximo **5 intentos cada 15 minutos** por IP. Si se supera ese límite, la API responde con `429 Too Many Requests`.

---

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone <url del repositorio>
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp .env.example .env
```

Editá el `.env` con tus datos:

```
PORT=3000
URI_DB=mongodb://localhost:27017/utnAtlasMongo
JWT_SECRET=tu_clave_secreta
ADMIN_EMAIL=admin@tudominio.com
```

### 4. Iniciar el servidor

```bash
node app.js
```

El servidor queda disponible en `http://localhost:PORT`.

---

## Endpoints

### Autenticación (públicos)

#### `POST /auth/register`

Registra un nuevo usuario. Si el email coincide con `ADMIN_EMAIL` en el `.env`, se le asigna automáticamente el rol `admin`; de lo contrario, el rol será `user`.

**Body:**
```json
{
  "username": "eternity",
  "email": "tutus@gmail.com",
  "password": "Passw0rd!"
}
```

**Respuesta exitosa `201`:**
```json
{
  "success": true,
  "data": {
    "id": "664f1a2b3c4d5e6f7a8b9c0d",
    "username": "eternity",
    "email": "tutus@gmail.com",
    "role": "user",
    "createdAt": "2026-06-01T00:00:00.000Z",
    "updatedAt": "2026-06-01T00:00:00.000Z",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

> La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial (`@$!%*?&.#_-`).

---

#### `POST /auth/login`

Inicia sesión y devuelve un token JWT.

> Este endpoint tiene rate limiting: máximo 5 intentos cada 15 minutos por IP.

**Body:**
```json
{
  "email": "tutus@gmail.com",
  "password": "Passw0rd!"
}
```

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

---

### Games — privados (rol: user)

Todos los endpoints de Juegos requieren el header:

```
Authorization: Bearer <token>
```

---

#### `GET /games`

Lista todos los juegos del usuario autenticado. Soporta query params opcionales para filtrar resultados.

**Query params opcionales:**

| Param | Tipo | Descripción |
|-------|------|-------------|
| `available` | `boolean` | Filtra por disponibilidad (`true` o `false`) |
| `studio` | `string` | Filtra por nombre de estudio |
| `tags` | `string` | Filtra por tag |

**Ejemplos:**

```
GET /games
GET /games?available=true
GET /games?studio=Valve
GET /games?available=true&studio=Valve&tags=FPS
```

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "664f1a2b3c4d5e6f7a8b9c0e",
      "name": "Celeste",
      "price": 1200,
      "studio": "MaddyMakesGames",
      "tags": "Plataformero",
      "stock": 5,
      "available": true,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "message": "Games fetched successfully"
}
```

---

#### `GET /games/:id`

Obtiene un juego por ID, solo si pertenece al usuario autenticado.

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 1200,
    "studio": "MaddyMakesGames",
    "tags": "Plataformero",
    "stock": 20,
    "available": true
  },
  "message": "Game fetched successfully"
}
```

---

#### `POST /games`

Crea un nuevo juego asociado al usuario autenticado. El campo `available` se calcula automáticamente según si `stock > 0`.

**Body:**
```json
{
  "name": "Celeste",
  "price": 1200,
  "studio": "MaddyMakesGames",
  "tags": "Plataformero",
  "stock": 20
}
```

**Campos requeridos:** `name`, `stock`
**Campos opcionales:** `price` (default `0`), `studio` (default `"Sin estudio"`), `tags` (default `"Sin tags"`)

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 1200,
    "studio": "MaddyMakesGames",
    "tags": "Plataformero",
    "stock": 20,
    "available": true
  },
  "message": "Game created successfully"
}
```

---

#### `PUT /games/:id`

Actualiza parcialmente un juego, solo si pertenece al usuario autenticado. Todos los campos son opcionales. Si se actualiza `stock`, el campo `available` se recalcula automáticamente.

**Body (todos los campos son opcionales):**
```json
{
  "price": 999,
  "stock": 0
}
```

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 999,
    "studio": "MaddyMakesGames",
    "tags": "Plataformero",
    "stock": 0,
    "available": false
  },
  "message": "Game updated successfully"
}
```

---

#### `DELETE /games/:id`

Elimina un juego, solo si pertenece al usuario autenticado.

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 1200,
    "studio": "MaddyMakesGames",
    "tags": "Plataformero",
    "stock": 20,
    "available": true
  },
  "message": "Game deleted successfully"
}
```

---

### Games — privados (rol: admin)

Requieren el header `Authorization: Bearer <token>` con un token de usuario con rol `admin`.

---

#### `GET /games/all`

Lista **todos** los juegos de todos los usuarios. Soporta los mismos query params opcionales que `GET /games`.

**Query params opcionales:**

| Param | Tipo | Descripción |
|-------|------|-------------|
| `available` | `boolean` | Filtra por disponibilidad (`true` o `false`) |
| `studio` | `string` | Filtra por nombre de estudio |
| `tags` | `string` | Filtra por tag |

**Ejemplo:**

```
GET /games/all?available=true&studio=Valve
```

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "664f1a2b3c4d5e6f7a8b9c0e",
      "name": "Celeste",
      "price": 1200,
      "studio": "MaddyMakesGames",
      "tags": "Plataformero",
      "stock": 5,
      "available": true,
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    },
    {
      "_id": "774f1a2b3c4d5e6f7a8b9c1f",
      "name": "Half-Life 2",
      "price": 800,
      "studio": "Valve",
      "tags": "FPS",
      "stock": 12,
      "available": true,
      "createdAt": "2025-02-10T00:00:00.000Z",
      "updatedAt": "2025-02-10T00:00:00.000Z"
    }
  ],
  "message": "All games fetched successfully"
}
```

**Respuesta si el token no tiene rol admin `403`:**
```json
{
  "success": false,
  "error": "Forbidden: insufficient permissions"
}
```

---

#### `DELETE /games/all/:id`

Elimina cualquier juego por ID sin importar a qué usuario pertenece.

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 1200,
    "studio": "MaddyMakesGames",
    "tags": "Plataformero",
    "stock": 20,
    "available": true
  },
  "message": "Game deleted successfully"
}
```

---

## Resumen de endpoints

| Método | Ruta | Rol requerido | Descripción |
|--------|------|---------------|-------------|
| POST | `/auth/register` | público | Registra un usuario |
| POST | `/auth/login` | público | Inicia sesión |
| GET | `/games` | user | Lista juegos propios |
| GET | `/games/:id` | user | Obtiene un juego propio |
| POST | `/games` | user | Crea un juego |
| PUT | `/games/:id` | user | Actualiza un juego propio |
| DELETE | `/games/:id` | user | Elimina un juego propio |
| GET | `/games/all` | admin | Lista todos los juegos |
| DELETE | `/games/all/:id` | admin | Elimina cualquier juego |

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | `3000` |
| `URI_DB` | URI de conexión a MongoDB | `mongodb://localhost:27017/mongo-db` |
| `JWT_SECRET` | Clave secreta para firmar tokens | `mi_clave_secreta` |
| `ADMIN_EMAIL` | Email al que se le asigna rol admin en el registro | `admin@tudominio.com` |