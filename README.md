# barrio-shop-backend

Arquitectura base para el backend de Barrio Shop.

## Estructura

```text
src/
  config/
    database.js
    environments.js
  modules/
    catalog/
      catalog.controller.js
      catalog.service.js
      catalog.repository.js
      catalog.routes.js
    orders/
      orders.controller.js
      orders.service.js
      orders.repository.js
      orders.routes.js
    delivery/
      delivery.service.js
      delivery.strategy.js
    payments/
      payments.service.js
  shared/
    middlewares/
      errorHandler.js
    utils/
      excelParser.js
  app.js
  server.js
```

## Inicio rápido

1. Instala dependencias con `npm install`.
2. Crea tu archivo `.env` con las variables necesarias.
3. Ejecuta `npm run dev` para desarrollo o `npm start` para producción.

## Variables sugeridas

- `PORT`
- `NODE_ENV`
- `DB_CLIENT`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `DB_FILE`
- `CORS_ORIGIN`
