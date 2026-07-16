require('dotenv').config();
const cognitoService = require('./src/shared/services/cognito.service');
const User = require('./src/database/models/User');
const { sequelize } = require('./src/config/database');

async function createAdmin() {
  const email = process.argv[2] || 'admin@tienda.com';
  const password = process.argv[3] || 'Admin1234!';
  const name = process.argv[4] || 'Administrador Principal';

  try {
    console.log('1. Conectando a la base de datos...');
    await sequelize.sync();

    console.log(`2. Creando admin en AWS Cognito (${email})...`);
    await cognitoService.signUp(email, password, [
      { Name: 'name', Value: name }
    ]);
    console.log('✅ Usuario creado en AWS Cognito exitosamente.');
    
    // Opcional: auto-confirmar el usuario en Cognito (si tuvieras permisos de admin en Cognito, 
    // pero con el SDK de cliente normal igual queda pendiente de confirmación. 
    // Lo ideal es que el admin ponga el código que le llegue al correo, o validarlo a mano).
    console.log('Revisa tu correo para el código de confirmación.');

    console.log(`3. Registrando admin en base de datos local SQLite...`);
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
        console.log('El usuario ya existía en la BD local, actualizando rol a admin...');
        existingUser.role = 'admin';
        await existingUser.save();
    } else {
        await User.create({
          name: name,
          email: email,
          passwordHash: 'COGNITO', 
          role: 'admin',
          isActive: true
        });
    }
    
    console.log('✅ ¡Administrador registrado y listo en SQLite!');
    console.log(`\nEmail: ${email}\nContraseña: ${password}\n`);
    console.log('⚠️ IMPORTANTE: Inicia sesión en la web e ingresa el código OTP que llegó al correo para activarlo por completo.');

  } catch (error) {
    console.error('❌ Error creando al administrador:', error.message);
    if (error.name) console.error('Código:', error.name);
  }
}

createAdmin().catch(console.error);
