function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .normalize("NFD") // Separa los acentos de las letras (ej. á -> a + ´)
    .replace(/[\u0300-\u036f]/g, "") // Borra los acentos sueltos
    .replace(/[^a-z0-9 -]/g, "") // Borra caracteres especiales (deja solo letras, números, espacios y guiones)
    .replace(/\s+/g, "-") // Cambia los espacios por guiones
    .replace(/-+/g, "-"); // Evita que queden guiones dobles (ej. mi--tienda -> mi-tienda)
}

  module.exports = generateSlug;