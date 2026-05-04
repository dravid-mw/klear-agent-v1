import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './AttachDropdown.css';

interface AttachDropdownProps {
  anchorEl: HTMLButtonElement | null;
  open: boolean;
  onClose: () => void;
}

const MENU_ITEMS = [
  { icon: 'far fa-file-pdf',  label: 'Upload Brief',             sub: false },
  { icon: 'far fa-image',     label: 'Upload Image',             sub: false },
  { icon: 'far fa-user-plus', label: 'Add Influencer Reference', sub: false },
  { icon: 'far fa-filter',    label: 'Add Filters',              sub: false },
  { icon: 'far fa-users',     label: 'Influencer Personas',      sub: true  },
] as const;

const DROPDOWN_HEIGHT = MENU_ITEMS.length * 44; // 220px
const GAP = 4;

export function AttachDropdown({ anchorEl, open, onClose }: AttachDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on Escape or outside click
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const onDown = (e: MouseEvent) => {
      if (
        dropdownRef.current?.contains(e.target as Node) ||
        anchorEl?.contains(e.target as Node)
      ) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, onClose, anchorEl]);

  if (!open || !anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();

  // Flip above/below based on available space
  const showAbove = rect.top >= DROPDOWN_HEIGHT + GAP + 16;
  const top = showAbove
    ? rect.top - DROPDOWN_HEIGHT - GAP
    : rect.bottom + GAP;

  return createPortal(
    <div
      className="attach-dd"
      style={{ top, left: rect.left }}
      ref={dropdownRef}
      role="menu"
    >
      {MENU_ITEMS.map(item => (
        <button
          key={item.label}
          className="attach-dd__item"
          role="menuitem"
          onClick={onClose}
        >
          <span className="attach-dd__icon">
            <i className={item.icon} />
          </span>
          <span className="attach-dd__label">{item.label}</span>
          {item.sub && (
            <span className="attach-dd__chevron">
              <i className="fas fa-chevron-right" />
            </span>
          )}
        </button>
      ))}
    </div>,
    document.body
  );
}
