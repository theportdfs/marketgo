const { Banner } = require('../models');

exports.seed = async function(knex) {
  // Knex is just used for the runner, we'll use Sequelize models for convenience
  await Banner.destroy({ where: {} });
  
  await Banner.bulkCreate([
    {
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=400&fit=crop',
      storeId: null,
      title: '¡Bienvenidos a Barrio Shop!',
      isActive: true,
      position: 1
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1200&h=400&fit=crop',
      storeId: 1, // Assuming Teemo is ID 1
      title: 'Descuentos en Frutas',
      isActive: true,
      position: 2
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?w=1200&h=400&fit=crop',
      storeId: 2, 
      title: 'Todo para el hogar',
      isActive: true,
      position: 3
    }
  ]);
};
