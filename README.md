# Peppa Pet’s · Clínica Veterinaria

Micro-app para clientes y personal de la clínica. Incluye autenticación, roles, fichas de mascotas, citas, servicios, catálogo, ventas, inventario y reportes básicos.

## Portal público en GitHub Pages

La carpeta `docs/` contiene una versión estática pública de la página institucional, preparada para GitHub Pages. Incluye servicios, datos de contacto, galería con carrusel y enlaces para coordinar por WhatsApp. GitHub Pages no ejecuta Laravel ni la base de datos: el login, la agenda y el panel interno requieren que el backend se despliegue en un hosting compatible.

## Requisitos

- PHP 8.3 o superior con extensiones PDO MySQL, SQLite, cURL, Mbstring, OpenSSL y Fileinfo.
- Composer 2.
- Node.js 24 LTS y npm.
- MySQL 8 o compatible.

## Instalación local

1. Instala dependencias:

   ```powershell
   composer install
   npm install
   ```

2. Copia `.env.example` a `.env` si aún no existe y genera la clave:

   ```powershell
   php artisan key:generate
   ```

3. Crea la base `vetapp` en MySQL y completa `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD` en `.env`.

4. Define el correo y contraseña del primer administrador en `INITIAL_ADMIN_EMAIL` y `INITIAL_ADMIN_PASSWORD`. Al sembrar la base se crea esa cuenta y los servicios veterinarios de inicio. Mantén esas credenciales fuera del repositorio.

5. Ejecuta migraciones y datos iniciales:

   ```powershell
   php artisan migrate --seed
   ```

6. Compila y arranca la app:

   ```powershell
   npm run build
   composer run dev
   ```

Abre `http://localhost:8000`. Las nuevas cuentas registradas desde la pantalla pública tienen el rol **cliente** y pueden solicitar citas sin esperar una verificación por correo. La pantalla de aviso de verificación puede mostrarse al registrarse, pero no bloquea el acceso a las citas. El administrador puede crear cuentas del personal desde **Personal**. El mailer inicial `log` solo registra mensajes en `storage/logs/laravel.log`, no los entrega.

## Funciones

- **Cliente:** registrar mascotas, solicitar citas, consultar estado y notas compartidas por la clínica, revisar servicios e inventario disponible, y consultar dirección, horarios y teléfonos.
- **Personal veterinario:** revisar citas y mascotas, actualizar el estado de cada atención y registrar notas, además de registrar ventas en caja.
- **Administrador:** todo lo anterior, más creación de personal, servicios, productos, ajustes de stock e indicadores de ventas e inventario.
- Las ventas y movimientos de stock se guardan en una transacción. Si el stock es insuficiente, se cancela toda la operación.
- No hay pagos en línea ni pedidos de clientes en esta versión.

## Pruebas y compilación

```powershell
php artisan test
npm run types:check
npm run build
```

Las pruebas usan SQLite en memoria; la app está configurada para MySQL mediante `.env`.

## Datos configurables de la clínica

Los teléfonos, dirección y horarios iniciales se encuentran en `config/vetapp.php` y se pueden reemplazar con variables `VET_CLINIC_*` en `.env`. El horario publicado es lunes a sábado de 9:00 a. m. a 8:00 p. m. y domingo de 9:00 a. m. a 3:00 p. m.

## Envío de correos con Gmail

El modo inicial `MAIL_MAILER=log` guarda los correos localmente y no los entrega. Para activar Gmail SMTP, habilita la verificación en dos pasos de la cuenta, crea una [contraseña de aplicación de Google](https://myaccount.google.com/apppasswords) y configura en `.env`:

```dotenv
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu-cuenta@gmail.com
MAIL_PASSWORD=contraseña-de-aplicación
MAIL_FROM_ADDRESS=tu-cuenta@gmail.com
MAIL_FROM_NAME="Peppa Pet's"
```

Usa la contraseña de aplicación de 16 caracteres, sin espacios, no la contraseña normal de Google. Guarda `.env` solo localmente, ejecuta `php artisan config:clear` y reinicia `php artisan serve` para aplicar los cambios. La configuración SMTP de Gmail usa TLS en el puerto 587; Google requiere verificación en dos pasos para crear contraseñas de aplicación. [Ajustes SMTP de Gmail](https://support.google.com/mail/answer/7104828), [contraseñas de aplicación](https://support.google.com/accounts/answer/185833).
