import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import type { AppRoute } from '../types/directory';
import { buildRouteHash } from '../utils/directory';

export interface BreadcrumbItem {
  label: string;
  route?: AppRoute;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  backLabel: string;
  backRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Breadcrumbs({
  items,
  backLabel,
  backRoute,
  onNavigate,
}: BreadcrumbsProps) {
  return (
    <div className="mb-8 flex flex-col items-center justify-between gap-3 sm:flex-row border-b border-[#5C3A21]/[0.08] pb-4">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-sm text-[#5C4738]"
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 text-[#756153] shrink-0"
                  aria-hidden="true"
                />
              )}
              {item.route && !isLast ? (
                <a
                  href={buildRouteHash(item.route)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route!);
                  }}
                  className="hover:text-[#8A5300] hover:underline transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? 'font-semibold text-[#231710]' : ''}
                >
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>

      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 520, damping: 28 }}
        onClick={() => onNavigate(backRoute)}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#231710] whitespace-nowrap shadow-[0_2px_0_#D8C8B4] shrink-0 transition-colors hover:border-[#D99B00] hover:bg-white"
      >
        <ArrowLeft className="h-4 w-4 text-[#5C3A21]" aria-hidden="true" />
        <span>{backLabel}</span>
      </motion.button>
    </div>
  );
}
