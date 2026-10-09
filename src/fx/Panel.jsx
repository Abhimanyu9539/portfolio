/**
 * The page's one surface: a hairline box with lime crop marks, and an optional
 * mono header strip naming what is inside. Replaces GlassCard — nothing here is
 * frosted or blurred. `ref` reaches the element because React 19 passes it as
 * an ordinary prop.
 */
export default function Panel({ as: Tag = "div", label, meta, scan = false, className = "", children, ...rest }) {
  return (
    <Tag className={`panel ${className}`} {...rest}>
      <span aria-hidden="true" className="panel-ck" />
      {scan && <span aria-hidden="true" className="panel-scan" />}
      {(label || meta) && (
        <div className="relative mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 label-mono text-dim">
          <span className="min-w-0">{label}</span>
          {meta && <span className="shrink-0">{meta}</span>}
        </div>
      )}
      {children}
    </Tag>
  );
}
