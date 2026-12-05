export default function PageHeader({ title, subtitle, action }) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold text-tinta-900 md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-tinta-500">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
