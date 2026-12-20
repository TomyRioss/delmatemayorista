# Variables de entorno para producción

El panel de administración usa PocketBase. Configurá estas variables en Vercel:

```env
POCKETBASE_URL=https://tu-dominio-de-pocketbase
KEYSTATIC_ADMIN_EMAIL=correo-del-superusuario-de-pocketbase
KEYSTATIC_ADMIN_PASSWORD=contraseña-del-superusuario-de-pocketbase
```

Aunque las dos últimas variables conservan el prefijo histórico `KEYSTATIC`, actualmente protegen el acceso al panel y autentican las operaciones administrativas con PocketBase.

`POCKETBASE_URL` debe apuntar al servidor de PocketBase y no debe terminar en `/`. No configures variables `KEYSTATIC_SECRET` ni `KEYSTATIC_GITHUB_*`: el sitio ya no usa Keystatic.

Las visitas de `/admin/visits` se guardan en la colección `visitas` de PocketBase (campos de texto `vid`, `path`, `day`; reglas de acceso vacías, solo superuser). No requiere variables extra.
