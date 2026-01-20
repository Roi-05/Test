type Props = {
  open: boolean
  title?: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}

export default function Modal({ open, title, onClose, children, footer }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800 w-full max-w-lg mx-4 text-gray-900 dark:text-gray-100">
        {title && (
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <div className="text-lg font-medium text-secondary-900 dark:text-gray-100">{title}</div>
          </div>
        )}
        <div className="px-5 py-4">
          {children}
        </div>
        {footer && (
          <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-800 bg-secondary-50 dark:bg-gray-800 flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}


