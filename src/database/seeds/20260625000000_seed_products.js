exports.seed = async function seed(knex) {
  await knex('products').del();

  await knex('products').insert([
    {
      sku: 'BSH-COF-001',
      name: 'Cafe molido premium 500g',
      description: 'Cafe tostado medio, ideal para filtro o cafetera italiana.',
      price: 7.5,
      stock: 50,
      image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
      status: 'active'
    },
    {
      sku: 'BSH-RIC-002',
      name: 'Arroz grano largo 1kg',
      description: 'Arroz de uso diario con buena textura y rendimiento.',
      price: 2.9,
      stock: 80,
      image_url: 'https://images.unsplash.com/photo-1516684732162-798a0062be99',
      status: 'active'
    },
    {
      sku: 'BSH-LEC-003',
      name: 'Leche entera 1L',
      description: 'Leche fresca para consumo diario y preparacion de bebidas.',
      price: 1.35,
      stock: 120,
      image_url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8',
      status: 'active'
    },
    {
      sku: 'BSH-PAA-004',
      name: 'Pan artesanal de caja',
      description: 'Pan suave para desayuno, sandwiches o tostadas.',
      price: 3.25,
      stock: 40,
      image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff',
      status: 'active'
    },
    {
      sku: 'BSH-HUE-005',
      name: 'Huevos por docena',
      description: 'Huevos frescos seleccionados para cocina diaria.',
      price: 2.75,
      stock: 60,
      image_url: 'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7',
      status: 'active'
    },
    {
      sku: 'BSH-ACE-006',
      name: 'Aceite vegetal 1L',
      description: 'Aceite para fritura y cocina general.',
      price: 4.8,
      stock: 35,
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5',
      status: 'active'
    },
    {
      sku: 'BSH-PAA-007',
      name: 'Pasta spaghetti 500g',
      description: 'Pasta seca de trigo para comidas rapidas y economicas.',
      price: 1.9,
      stock: 70,
      image_url: 'https://images.unsplash.com/photo-1551462147-663b34d7c3d7',
      status: 'active'
    },
    {
      sku: 'BSH-TOM-008',
      name: 'Tomate maduro 1kg',
      description: 'Tomate fresco para ensaladas, salsa y cocina casera.',
      price: 2.1,
      stock: 45,
      image_url: 'https://images.unsplash.com/photo-1546470427-227f6f5b9f7b',
      status: 'active'
    }
  ]);
};