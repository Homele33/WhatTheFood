import type { ReactNode, SVGProps } from "react";

/** One stroke family for the whole app: 24px grid, 2px round strokes, currentColor. */
function Icon({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      className="ico"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const DiceIcon = () => (
  <Icon className="ico ico-dice">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
  </Icon>
);
export const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
export const MinusIcon = () => <Icon><path d="M5 12h14" /></Icon>;
export const SearchIcon = () => <Icon><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></Icon>;
export const CheckIcon = () => <Icon><path d="m4.5 12.5 4.5 4.5 10.5-11" /></Icon>;
export const CopyIcon = () => <Icon><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></Icon>;
export const UpIcon = () => <Icon><path d="M12 19V5M6 11l6-6 6 6" /></Icon>;
export const DownIcon = () => <Icon><path d="M12 5v14M6 13l6 6 6-6" /></Icon>;
export const XIcon = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const PencilIcon = () => <Icon><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></Icon>;
export const TrashIcon = () => <Icon><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></Icon>;
export const LinkOutIcon = () => <Icon><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Icon>;
export const ArrowDownIcon = () => <Icon><path d="M12 4v15M6 13l6 6 6-6" /></Icon>;
export const ShareIcon = () => <Icon><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M8 11H6a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-2" /></Icon>;
export const BasketIcon = () => <Icon><path d="M3.5 10h17l-1.6 9a1.5 1.5 0 0 1-1.5 1.2H6.6A1.5 1.5 0 0 1 5.1 19L3.5 10Z" /><path d="m8 10 3-6M16 10l-3-6" /></Icon>;
export const TimerIcon = () => <Icon><circle cx="12" cy="13.5" r="7" /><path d="M12 10v3.5l2.2 1.6M9.5 3.5h5M12 3.5v3" /></Icon>;
export const ListIcon = () => <Icon><path d="M9 6.5h11M9 12h11M9 17.5h11" /><circle cx="4.5" cy="6.5" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="17.5" r="1" fill="currentColor" /></Icon>;
export const PotIcon = () => <Icon><path d="M4 10h16v6.5a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5V10Z" /><path d="M2 10h20M9 6.5c0-1 .8-1.5.8-2.5M14 6.5c0-1 .8-1.5.8-2.5" /></Icon>;
/** Points to the next step in the reading direction (flipped in RTL by CSS); add "flip-back" for "previous". */
export const ArrowNextIcon = ({ className = "" }: { className?: string }) => (
  <Icon className={`ico ico-next ${className}`}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
);
export const CameraIcon = () => <Icon><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2.5h6L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" /><circle cx="12" cy="13" r="3.5" /></Icon>;
export const CompassIcon = () => <Icon><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5Z" /></Icon>;
export const UsersIcon = () => <Icon><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .8 3 3 3 6" /></Icon>;
export const ShelfIcon = () => <Icon><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 11h16M8 7h2M8 15h2" /></Icon>;
export const FlameIcon = () => <Icon><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1.5 1 2 2 2 3 1-2 1-4 1-7Z" /></Icon>;
export const BackIcon = () => <Icon className="ico ico-next flip-back"><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
