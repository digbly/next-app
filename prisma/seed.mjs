import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME?.trim() || 'Site Admin'

  if (!email || !password) {
    console.log('[seed] ADMIN_EMAIL/ADMIN_PASSWORD not set; skipping admin seed.')
    return
  }
  if (password.length < 8) {
    throw new Error('[seed] ADMIN_PASSWORD must be at least 8 characters.')
  }

  // Never overwrite an existing account: the operator may have changed the
  // password or the role after the first boot.
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log(`[seed] admin ${email} already exists; leaving it untouched.`)
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.create({
    data: { email, name, passwordHash, role: 'ADMIN' },
  })
  console.log(`[seed] created admin ${email}. Change the password after signing in.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
