import { useRef } from "react";

/**
 * The page's one surface: frosted panel with a border that lights up where the
 * cursor is. The pointer position is written straight to the element's CSS
 * custom properties, so moving the mouse never re-renders React.
 */
export default function GlassCard({
  as: Tag = "div",
  className = "",
  spotlight = true,
  children,
  ...rest
}) {
  const ref = useRef(null);

  const track = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <Tag
      ref={ref}
      onPointerMove={spotlight ? track : undefined}
      className={`glass ${spotlight ? "spotlight" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
