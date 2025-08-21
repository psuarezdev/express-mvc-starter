# Express MVC Starter

Proyecto de express con autenticación, inyección de dependencias, prisma y ejs

## Prerequisitos

**Node versión v22.14.0**
<br />
**pnpm versión 10.11.0**
<br />
**typescript versión 5.x.x**

## Configurar el proyecto

### Clonar el repositorio

```shell
git clone git@gitea.contactel.es:psuaben/express-mvc-starter.git
```

### Instalar paquetes

```shell
pnpm i
```

### Configurar archivo .env

```js
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<db_name>?schema=public"
COOKIE_SECRET="your_cookie_secret"
```

### Crear cliente de prisma

```shell
pnpx prisma generate
```

### Ejecutar la aplicación

```shell
pnpm dev
```
