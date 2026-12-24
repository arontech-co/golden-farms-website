import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'

import { ContentTransfer } from './ContentTransfer'

/** /admin/content-transfer — export site content as a ZIP and import it on another Golden Farms site. */
export function ContentTransferView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, locale, visibleEntities } = initPageResult
  const { routes, admin } = req.payload.config
  if (!req.user) redirect(`${routes.admin}${admin.routes.login}?redirect=${encodeURIComponent(`${routes.admin}/content-transfer`)}`)

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <ContentTransfer apiBase={`${routes.api}/content-transfer`} />
      </Gutter>
    </DefaultTemplate>
  )
}
