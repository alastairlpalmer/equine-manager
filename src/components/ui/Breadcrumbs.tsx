'use client';

import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
}

export function Breadcrumbs({ items, showHome = true }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1 text-sm text-stone-500 mb-4 overflow-x-auto">
      {showHome && (
        <>
          <Link 
            href="/" 
            className="flex items-center hover:text-stone-700 transition-colors flex-shrink-0"
          >
            <Home className="w-4 h-4" />
          </Link>
          <ChevronRight className="w-4 h-4 flex-shrink-0" />
        </>
      )}
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-1 min-w-0">
          {item.href ? (
            <Link 
              href={item.href} 
              className="hover:text-stone-700 transition-colors truncate"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-stone-800 font-medium truncate">{item.label}</span>
          )}
          {index < items.length - 1 && (
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
          )}
        </span>
      ))}
    </nav>
  );
}
