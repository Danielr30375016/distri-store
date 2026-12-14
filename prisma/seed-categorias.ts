// Crea las categorías y subcategorías de la tienda (definidas con el cliente, dic-2026).
//
//   npm run db:categorias
//
// Es SEGURO correrlo varias veces: solo crea lo que falta. No borra ni modifica
// categorías existentes ni productos. Después se pueden renombrar, agregar o borrar
// desde el admin (/admin → 🏷️ Categorías).
// Primero las variables de entorno (antes de importar la base de datos)
import './load-env'

import { prisma } from '../lib/db'

const CATEGORIAS: Record<string, string[]> = {
  'Ferretería': [
    'Tornillería y fijaciones',
    'Plomería',
    'Pinturas y accesorios',
    'Adhesivos y selladores',
    'Cerrajería',
    'Seguridad industrial',
    'Construcción',
  ],
  'Herramienta manual': [
    'Martillos y mazos',
    'Destornilladores',
    'Llaves',
    'Alicates y pinzas',
    'Medición y nivelación',
    'Corte',
  ],
  'Herramienta eléctrica': [
    'Taladros y rotomartillos',
    'Pulidoras',
    'Sierras',
    'Atornilladores',
    'Accesorios y discos',
  ],
  'Eléctricos': [
    'Eléctricos residenciales',
    'Eléctricos comerciales',
    'Eléctricos industriales',
  ],
}

async function main() {
  let nuevasCat = 0
  let nuevasSub = 0

  for (const [nombre, subcategorias] of Object.entries(CATEGORIAS)) {
    const existente = await prisma.category.findUnique({ where: { name: nombre } })
    const categoria = existente ?? (await prisma.category.create({ data: { name: nombre } }))
    if (!existente) nuevasCat++

    for (const sub of subcategorias) {
      const yaExiste = await prisma.subcategory.findUnique({
        where: { categoryId_name: { categoryId: categoria.id, name: sub } },
      })
      if (!yaExiste) {
        await prisma.subcategory.create({ data: { categoryId: categoria.id, name: sub } })
        nuevasSub++
      }
    }
    console.log(`✔ ${nombre} (${subcategorias.length} subcategorías)`)
  }

  console.log(`\nListo: ${nuevasCat} categorías y ${nuevasSub} subcategorías nuevas.`)
  const otras = await prisma.category.findMany({
    where: { name: { notIn: Object.keys(CATEGORIAS) } },
    select: { name: true },
  })
  if (otras.length) {
    console.log(
      `\nOjo: también existen estas categorías anteriores: ${otras.map(o => o.name).join(', ')}.` +
        '\nSi ya no se usan, bórralas desde el admin y reasigna sus productos.'
    )
  }
}

main()
  .catch(err => {
    console.error('Error creando categorías:', err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
