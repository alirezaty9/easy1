import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardList, Menu, Moon, Sun, X } from 'lucide-react';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import { useTheme } from '@/src/hooks/useTheme';
import { formatNumber } from '@/src/utils/format';

const NAV_LINKS = [
  { to: '/', label: 'خانه' },
  { to: '/laptops', label: 'لپ‌تاپ‌ها' },
  { to: '/compare', label: 'مقایسه لپ‌تاپ' },
  { to: '/build', label: 'اسمبل آنلاین' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' },
];

export function Header() {
  const { items } = useInquiryList();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          dir="ltr"
          aria-label="easy1، صفحه اول"
          className="inline-flex items-center gap-1 text-xl font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg px-1"
        >
          <span>easy</span>
          <span className="inline-flex h-7 w-7 -rotate-6 items-center justify-center rounded-lg bg-accent text-base text-on-accent">
            1
          </span>
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-1 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 transition-colors ${
                  isActive
                    ? 'bg-accent-subtle text-accent-ink font-semibold'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/inquiry"
            className="inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-xl bg-accent text-on-accent text-xs sm:text-sm font-medium hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ClipboardList className="w-4 h-4" />
            <span>لیست استعلام</span>
            {items.length > 0 && (
              <span className="tabular-nums font-bold">
                ({formatNumber(items.length)})
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="md:hidden border-t border-line bg-surface px-4 py-4 space-y-1 shadow-card"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-subtle text-accent-ink font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
