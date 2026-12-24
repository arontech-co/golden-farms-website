import type { ServerProps } from 'payload'

/** "Content Transfer" entry at the end of the admin navigation. */
export function ContentTransferNavLink({ payload }: ServerProps) {
  return (
    <a className="nav__link" href={`${payload.config.routes.admin}/content-transfer`}>
      <span className="nav__link-label">Content Transfer</span>
    </a>
  )
}
