# barrio-shop-backend

Backend para Barrio Shop, orientado a soportar la operación de una tienda online con enfoque en comercio local, catálogos de productos, pedidos, pagos, cupones, reseñas y gestión de tiendas.

## Objetivo del proyecto

Este servicio proporciona la capa de negocio y API necesaria para que la aplicación pueda:

- gestionar autenticación y usuarios
- exponer catálogos de productos y promociones
- manejar carritos de compra y órdenes
- soportar flujos de pagos y webhooks
- administrar tiendas, cupones, banners, bundles e invoices
- gestionar archivos de imagen y documentos
- ofrecer integraciones con servicios externos como AWS y sockets en tiempo real

## Tecnologías principales

- Node.js y Express para la API REST
- Knex y Sequelize para acceso a datos
- PostgreSQL y SQLite como motores de base de datos
- JWT, bcrypt y Joi para seguridad y validación
- Socket.IO para eventos en tiempo real
- AWS SDK para Cognito y S3
- PDFKit y ExcelJS para generación de documentos
- Node-cron para tareas programadas

## Estructura general

```text
src/
  app.js
  server.js
  config/
  database/
  modules/
    auth/
    catalog/
    carts/
    coupons/
    stores/
    reviews/
    orders/
    webhooks/
    banners/
    bundles/
    uploads/
    invoices/
    companies/
  shared/
```

## Funcionalidades principales

- Autenticación y autorización
- Catálogo de productos y categorías
- Carrito y checkout
- Gestión de pedidos y estado de orden
- Cupones y promociones
- Reviews y valoración de productos
- Gestión de tiendas y comercios
- Subida y procesamiento de archivos
- Integración con pagos y webhooks

## Inicio rápido

1. Instala las dependencias con `npm install`.
2. Configura el archivo `.env` con tus credenciales y valores locales.
3. Ejecuta el proyecto en modo desarrollo con `npm run dev`.
4. Para base de datos, puedes aplicar migraciones con `npm run db:migrate` y cargar datos base con `npm run db:seed`.

## Notas

El proyecto está pensado como un backend modular y escalable, con separación por dominios para facilitar el mantenimiento y la extensión de nuevas funcionalidades.
