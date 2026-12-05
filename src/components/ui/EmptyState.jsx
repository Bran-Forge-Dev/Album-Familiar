export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-crema-300 bg-crema-50 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-dorado-100 text-dorado-500">
          <Icon className="size-7" />
        </div>
      )}
      <h2 className="text-xl font-semibold text-tinta-900">{title}</h2>
      {children && <p className="mt-2 max-w-sm text-tinta-500">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
