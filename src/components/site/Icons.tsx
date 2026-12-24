type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
export const HomeIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>);
export const BagIcon = ({ className }: P) => (<svg {...base} strokeWidth={2.4} className={className}><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const BookIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z" /></svg>);
export const HeartIcon = ({ className, filled }: P & { filled?: boolean }) => (<svg {...base} fill={filled ? "currentColor" : "none"} className={className}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>);
export const UserIcon = ({ className }: P) => (<svg {...base} className={className}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>);
export const InstagramIcon = ({ className }: P) => (<svg {...base} strokeWidth={2} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>);
export const TikTokIcon = ({ className }: P) => (<svg {...base} strokeWidth={2} className={className}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.8 2.4 4.6 5 5" /></svg>);
export const WhatsAppIcon = ({ className }: P) => (<svg {...base} strokeWidth={2} className={className}><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /><path d="M9 9.5c.3 2 1.8 3.8 4.5 4.5l1-1.2 1.8.8-.4 1.6c-3.6.3-7.4-3-7.4-6.6l1.6-.4.8 1.8z" /></svg>);
export const MenuIcon = ({ className }: P) => (<svg {...base} strokeWidth={2.4} className={className}><path d="M4 6h16M4 12h16M4 18h16" /></svg>);
export const ArrowLeftIcon = ({ className }: P) => (<svg {...base} strokeWidth={2.4} className={className}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>);



