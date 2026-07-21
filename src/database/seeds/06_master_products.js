exports.seed = async function(knex) {
  const productsToInsert = [
    {
      sku: '7702004001111',
      name: 'Arroz Diana Premium x 500g',
      category: 'Despensa',
      image_url: 'https://cdn.pixabay.com/photo/2016/02/29/05/46/brown-rice-1228199_1280.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      sku: '7702004002222',
      name: 'Aceite Girasol Premier 1000ml',
      category: 'Despensa',
      image_url: 'https://cdn.pixabay.com/photo/2015/10/24/11/09/olive-oil-1004149_1280.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      sku: '7702004003333',
      name: 'Azúcar Manuelita Refinada 1kg',
      category: 'Despensa',
      image_url: 'https://cdn.pixabay.com/photo/2014/11/28/19/23/sugar-549097_1280.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      sku: '7702004004444',
      name: 'Café Águila Roja 250g',
      category: 'Despensa',
      image_url: 'https://cdn.pixabay.com/photo/2016/04/12/11/19/coffee-1324126_1280.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      sku: '7702004006666',
      name: 'Leche Colanta Entera 1 Litro',
      category: 'Lácteos',
      image_url: 'https://cdn.pixabay.com/photo/2017/07/05/15/41/milk-2474993_1280.jpg',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  for (const p of productsToInsert) {
    const exists = await knex('products').where({ sku: p.sku }).first();
    if (!exists) {
      await knex('products').insert(p);
    }
  }
};
