import type { Access, Where } from 'payload'

export const isAuthenticated: Access = ({ req }) => Boolean(req.user)

/** Logged-in editors see everything; the public only sees published documents. */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { published: { equals: true } }
  return where
}
