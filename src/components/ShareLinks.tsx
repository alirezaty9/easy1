import { Linkedin, Mail, MessageCircle, Send } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ShareLinksProps {
  title: string;
  className?: string;
}

interface ShareTarget {
  label: string;
  icon: LucideIcon;
  buildHref: (url: string, title: string) => string;
}

const SHARE_TARGETS: ShareTarget[] = [
  {
    label: 'ایمیل',
    icon: Mail,
    buildHref: (url, title) => `mailto:?subject=${title}&body=${url}`,
  },
  {
    label: 'لینکدین',
    icon: Linkedin,
    buildHref: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  },
  {
    label: 'واتساپ',
    icon: MessageCircle,
    buildHref: (url, title) => `https://api.whatsapp.com/send?text=${title}%20${url}`,
  },
  {
    label: 'تلگرام',
    icon: Send,
    buildHref: (url, title) => `https://t.me/share/url?url=${url}&text=${title}`,
  },
];

/** Round share buttons for the current page (email, LinkedIn, WhatsApp, Telegram). */
export function ShareLinks({ title, className = '' }: ShareLinksProps) {
  const url = encodeURIComponent(window.location.href);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {SHARE_TARGETS.map(({ label, icon: Icon, buildHref }) => (
        <a
          key={label}
          href={buildHref(url, encodedTitle)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`اشتراک‌گذاری در ${label}`}
          title={label}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-accent hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
