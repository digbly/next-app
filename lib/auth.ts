import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'

import { recordAudit } from '@/lib/audit'
import { verifyPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { loginSchema } from '@/lib/validation'

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })
        const passwordOk = user
          ? await verifyPassword(parsed.data.password, user.passwordHash)
          : false
        if (!user || !passwordOk || user.banned) {
          await recordAudit({
            action: 'LOGIN_FAILED',
            actorEmail: parsed.data.email,
            metadata: { reason: user?.banned ? 'banned' : 'invalid_credentials' },
          })
          return null
        }

        await recordAudit({
          action: 'LOGIN',
          actorId: user.id,
          actorEmail: user.email,
        })
        return { id: user.id, name: user.name, email: user.email, role: user.role }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role ?? 'USER'
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === 'string' ? token.id : ''
        session.user.role = typeof token.role === 'string' ? token.role : 'USER'
      }
      return session
    },
  },
})
