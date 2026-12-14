// Pone una contraseña nueva para el admin directamente en la base de datos.
// Útil si se olvidó la contraseña.
//
//   npm run admin:password
//
// Usa la DATABASE_URL de .env.local (o .env). Pide la contraseña dos veces sin mostrarla.
// Primero las variables de entorno (antes de importar la base de datos)
import './load-env'

import readline from 'node:readline'
import { setAdminPassword, validateNewPassword } from '../lib/adminCredential'
import { prisma } from '../lib/db'

function askHidden(question: string): Promise<string> {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    // Oculta lo que se escribe
    ;(rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(question)) process.stdout.write(question)
    }
    rl.question(question, answer => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
  })
}

async function main() {
  const host = (process.env.DATABASE_URL ?? '').replace(/^.*@([^/:?]+).*$/, '$1')
  console.log(`Base de datos: ${host || '(sin DATABASE_URL)'}`)

  const password = await askHidden('Nueva contraseña del admin: ')
  const error = validateNewPassword(password)
  if (error) throw new Error(error)
  const confirm = await askHidden('Repítela: ')
  if (confirm !== password) throw new Error('No coinciden')

  await setAdminPassword(password)
  console.log('✔ Contraseña actualizada. Las sesiones abiertas se cerraron.')
}

main()
  .catch(err => {
    console.error('✖', err instanceof Error ? err.message : err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
