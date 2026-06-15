import React from 'react'

interface Props {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[11px] tracking-[0.22em] uppercase text-ink-500 mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-[28px] md:text-[34px] tracking-tight text-ink-900 leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-[14px] text-ink-600 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
