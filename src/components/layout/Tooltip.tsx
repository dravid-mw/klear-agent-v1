import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Tooltip.css';

export type TooltipPlacement = 'right' | 'above';

interface TooltipProps {
  label: string;
  /** Only render the tooltip when this is true (e.g. sidebar is collapsed) */
  enabled?: boolean;
  /** Where the tooltip bubble appears relative to the trigger */
  placement?: TooltipPlacement;
  children: React.ReactNode;
}

export function Tooltip({ label, enabled = true, placement = 'right', children }: TooltipProps) {
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  if (!enabled) return <>{children}</>;

  const show = () => {
    if (!wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    if (placement === 'above') {
      setCoords({ top: r.top - 4, left: r.left + r.width / 2 });
    } else {
      setCoords({ top: r.top + r.height / 2, left: r.right + 10 });
    }
  };

  return (
    <div ref={wrapRef} className="tooltip-wrap" onMouseEnter={show} onMouseLeave={() => setCoords(null)}>
      {children}
      {coords && createPortal(
        <div
          className={`ds-tooltip${placement === 'above' ? ' ds-tooltip--above' : ''}`}
          style={{ top: coords.top, left: coords.left }}
        >
          {placement === 'above'
            ? <div className="ds-tooltip__arrow ds-tooltip__arrow--down" />
            : <div className="ds-tooltip__arrow" />
          }
          {label}
        </div>,
        document.body
      )}
    </div>
  );
}
