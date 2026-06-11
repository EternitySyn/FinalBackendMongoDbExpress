# Trabajo-Practico-Nico

API REST construida con **Express** y **MongoDB** que implementa autenticación con **JWT** y sigue el patrón de arquitectura **MVC**. Permite gestionar Juegos asociados a un usuario autenticado.

---

## Tecnologías utilizadas

- Node.js + Express
- MongoDB + Mongoose
- JSON Web Tokens (jsonwebtoken)
- bcryptjs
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
│   └── limiterMiddleware.js
├── models/
│   ├── UserModel.js
│   └── GameModel.js
├── routes/
│   ├── authRouter.js
│   └── gameRouter.js
├── .env
├── .env.example
├── app.js
└── README.md
```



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

Registra un nuevo usuario.

**Body:**
```json
"data": {
  "id": "664f1a2b3c4d5e6f7a8b9c0d",
  "username": "eternity",
  "email": "tutus@gmail.com",
  "createdAt": "...",
  "updatedAt": "...",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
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
    "createdAt": "2026-06-01T00:00:00.000Z",
    "updatedAt": "2026-06-01T00:00:00.000Z"
  },
  "message": "User registered successfully"
}
```

> La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un caracter especial.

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

### Games (privados)

Todos los endpoints de Juegos requieren el header:

```
Authorization: Bearer <token>
```

---

#### `GET /games`

Lista todos los Juegos del usuario autenticado.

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

Obtiene un Juego por ID, solo si pertenece al usuario autenticado.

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

Crea un nuevo Juego asociado al usuario autenticado.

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

**Respuesta exitosa `200`:**
```json
{
  "success": true,
  "data": {
    "_id": "664f1a2b3c4d5e6f7a8b9c0e",
    "name": "Celeste",
    "price": 1200,
    "stock": 20,
    "available": true
  },
  "message": "Game created successfully"
}
```

---

#### `PATCH /games/:id`

Actualiza parcialmente un Juego, solo si pertenece al usuario autenticado.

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
    "price": 1200,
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

Elimina un Juego, solo si pertenece al usuario autenticado.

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

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | `3000` |
| `URI_DB` | URI de conexión a MongoDB Atlas | `mongodb://localhost:27017/mongo-db` |
| `JWT_SECRET` | Clave secreta para firmar tokens | `mi_clave_secreta` |