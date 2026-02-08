# CHILELE - Configuración de Supabase

## 🚀 Pasos para Configurar Autenticación

### 1. Configurar Variables de Entorno

1. Copia el archivo `.env.example` a `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Edita `.env.local` y agrega tus credenciales de Supabase:
   ```env
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_clave_anon
   ```

### 2. Inicializar la Base de Datos

1. Abre tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a SQL Editor
3. Copia y pega el contenido de `supabase-schema.sql`
4. Ejecuta el script

Esto creará:
- Tabla `profiles` para perfiles de usuario
- Tabla `user_stats` para estadísticas sincronizadas
- Vista materializada `leaderboard` para rankings
- Triggers automáticos para mantener datos actualizados
- Políticas RLS (Row Level Security) para seguridad

### 3. Configurar Autenticación Email

1. En Supabase Dashboard, ve a **Authentication** > **Providers**
2. Habilita **Email**
3. Configura:
   - ✅ Enable Email provider
   - ✅ Confirm email (opcional para desarrollo local)
   - Site URL: `http://localhost:5173` (desarrollo) o tu dominio (producción)
   - Redirect URLs: `http://localhost:5173/**` (agrega tu dominio también)

### 4. Testing Local con Supabase CLI (Opcional)

Si quieres correr Supabase localmente:

```bash
# Instalar Supabase CLI
npm install -g supabase

# Inicializar proyecto
supabase init

# Aplicar migraciones
supabase db reset

# Iniciar servicios locales
supabase start
```

La URL local será: `http://localhost:54321`
La clave anon por defecto se mostrará en la terminal.

---

## 📊 Características Implementadas

### Autenticación
- ✅ Registro de usuarios (email + contraseña)
- ✅ Login/Logout
- ✅ Persistencia de sesión automática
- ✅ Recuperación de contraseña
- ✅ Perfiles de usuario con username

### Estadísticas Sincronizadas
- ✅ Migración automática de localStorage a Supabase
- ✅ Fallback a localStorage para usuarios no autenticados
- ✅ Sincronización en tiempo real
- ✅ Racha diaria tracking
- ✅ Distribución de intentos

### Ranking Global
- ✅ Leaderboard con top 50 jugadores
- ✅ Filtros por: Racha Actual, Mejor Racha, % Victoria
- ✅ Vista materializada optimizada para performance
- ✅ Highlight de posición del usuario actual
- ✅ Medallas para top 3

### UX/UI
- ✅ Modales de autenticación con diseño vintage
- ✅ UserMenu con dropdown
- ✅ Integración seamless con tema cartográfico existente
- ✅ Animaciones consistentes con Framer Motion

---

## 🔒 Seguridad

El proyecto implementa:
- **Row Level Security (RLS)**: Los usuarios solo pueden ver/editar sus propios datos
- **Server-side validation**: Triggers de PostgreSQL validan datos
- **Anon key segura**: La clave anon solo permite operaciones autorizadas
- **Password hashing**: Supabase maneja el hashing automáticamente
- **Email verification**: Opcional, configurable por entorno

---

## 🗂️ Estructura de Datos

### Tabla `profiles`
```sql
id          UUID (FK to auth.users)
username    TEXT (unique, 3-20 chars)
avatar_url  TEXT (nullable)
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```

### Tabla `user_stats`
```sql
id                    UUID (PK)
user_id               UUID (FK to auth.users, unique)
games_played          INTEGER
games_won             INTEGER
current_streak        INTEGER
max_streak            INTEGER
guess_distribution    JSONB
last_played_date      DATE
created_at            TIMESTAMPTZ
updated_at            TIMESTAMPTZ
```

### Vista `leaderboard`
```sql
id               UUID
username         TEXT
avatar_url       TEXT
current_streak   INTEGER
max_streak       INTEGER
games_won        INTEGER
games_played     INTEGER
win_percentage   DECIMAL
rank             INTEGER (calculated)
updated_at       TIMESTAMPTZ
```

---

## 🧪 Testing

### Crear usuario de prueba:
```typescript
// En la consola del navegador:
await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'password123',
  options: {
    data: { username: 'test_user' }
  }
})
```

### Verificar datos:
```sql
-- Ver todos los perfiles
SELECT * FROM profiles;

-- Ver estadísticas de un usuario
SELECT * FROM user_stats WHERE user_id = 'uuid-here';

-- Ver leaderboard
SELECT * FROM leaderboard ORDER BY rank;

-- Refrescar leaderboard manualmente
SELECT refresh_leaderboard();
```

---

## 🐛 Troubleshooting

### Error: "Missing Supabase environment variables"
- Verifica que `.env.local` existe y tiene las variables correctas
- Reinicia el servidor de desarrollo (`bun dev`)

### Error: "Failed to fetch"
- Verifica que la URL de Supabase es correcta
- Verifica que el proyecto de Supabase está activo
- Chequea la consola de red del navegador para más detalles

### Las estadísticas no se sincronizan
- Verifica que el usuario está autenticado
- Chequea la consola del navegador para errores
- Verifica que las políticas RLS estén correctamente configuradas

### El leaderboard está vacío
- Ejecuta `SELECT refresh_leaderboard();` en SQL Editor
- Verifica que hay usuarios con `games_played > 0`
- Chequea que la vista materializada se creó correctamente

---

## 📝 Próximos Pasos (Opcional)

- [ ] Autenticación con Google/GitHub (OAuth)
- [ ] Avatares personalizados con upload a Supabase Storage
- [ ] Sistema de amigos/seguir usuarios
- [ ] Notificaciones push cuando pierdas tu racha
- [ ] Desafíos diarios compartidos
- [ ] Modo multijugador en tiempo real (Supabase Realtime)

---

## 🔗 Enlaces Útiles

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
