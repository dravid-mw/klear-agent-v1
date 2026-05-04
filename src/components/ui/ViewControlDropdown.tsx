import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import './ViewControlDropdown.css';

interface ViewControlDropdownProps {
  /** Muted regular-weight prefix, e.g. "Sort by", "Show". Omit for value-only variant. */
  label?: string;
  /** Initial selected value */
  value: string;
  /** Ordered list of options to display in the menu */
  options: string[];
  /** Called when the user picks a new option */
  onChange?: (value: string) => void;
}

const GAP = 4; // px between trigger and menu

/**
 * Klear DS — View Controls DropDown  (Figma 5410:3122 / 5410:3123)
 *
 * Gray-lightest pill that opens a portal menu 4 px below the trigger.
 * Manages selected state internally; optionally notifies via onChange.
 */
export function ViewControlDropdown({ label, value, options, onChange }: ViewControlDropdownProps) {
  const [selected, setSelected] = useState(value);
  const [open, setOpen] = useState(false);
  const btnRef  = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onKey  = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e: MouseEvent) => {
      if (
        menuRef.current?.contains(e.target as Node) ||
        btnRef.current?.contains(e.target as Node)
      ) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  const handleSelect = (opt: string) => {
    setSelected(opt);
    onChange?.(opt);
    setOpen(false);
  };

  // Portal position — align left edge of menu with trigger, 4px below
  const rect = btnRef.current?.getBoundingClientRect();
  const menuStyle = rect
    ? { top: rect.bottom + GAP, left: rect.left, minWidth: rect.width }
    : {};

  return (
    <>
      <button
        ref={btnRef}
        className={`view-control-dd${open ? ' view-control-dd--open' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {label && <span className="view-control-dd__label">{label}</span>}
        <span className="view-control-dd__value">{selected}</span>
        <i className={`fas fa-chevron-down view-control-dd__icon${open ? ' view-control-dd__icon--up' : ''}`} />
      </button>

      {open && rect && createPortal(
        <div
          ref={menuRef}
          className="vcd-menu"
          style={menuStyle}
          role="listbox"
        >
          {options.map(opt => (
            <button
              key={opt}
              className={`vcd-menu__item${opt === selected ? ' vcd-menu__item--selected' : ''}`}
              role="option"
              aria-selected={opt === selected}
              onClick={() => handleSelect(opt)}
            >
              <span className="vcd-menu__item-label">{opt}</span>
            </button>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}
