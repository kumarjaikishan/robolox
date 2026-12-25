export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="neu-inset-sm flex flex-col items-center justify-center rounded-lg px-6 py-10 text-center">
      {Icon && (
        <div className="neu-icon-well mb-3 flex h-11 w-11 items-center justify-center rounded-lg neu-text-secondary">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold tracking-tight neu-text-primary">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed neu-text-muted">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
