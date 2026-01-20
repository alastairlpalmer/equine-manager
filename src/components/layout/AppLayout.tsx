'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  HopOff,
  TreeDeciduous,
  Home,
  Users,
  FileText,
  Syringe,
  Menu,
  X,
  Users2,
  Link2,
  LogOut,
  Settings,
  ChevronDown,
  ChevronRight,
  User,
  Shield,
  Calendar,
  Utensils,
  Heart,
  Activity,
  Stethoscope,
  Hammer,
  Pill,
  Building2,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { supabase, signOut } from '@/lib/supabase';

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
}

// Navigation organized by section
const navSections = [
  {
    title: null, // Main section, no title
    collapsible: false,
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/calendar', label: 'Calendar', icon: Calendar },
    ]
  },
  {
    title: 'Animals',
    collapsible: true,
    items: [
      { href: '/livestock', label: 'Livestock', icon: HopOff },
      { href: '/herds', label: 'Herds', icon: Users2 },
      { href: '/feeding', label: 'Feeding Chart', icon: Utensils },
      { href: '/breeding', label: 'Breeding', icon: Heart },
    ]
  },
  {
    title: 'Health',
    collapsible: true,
    items: [
      { href: '/health', label: 'Health Log', icon: Activity },
      { href: '/vet-visits', label: 'Vet Visits', icon: Stethoscope },
      { href: '/farrier', label: 'Farrier', icon: Hammer },
      { href: '/worming', label: 'Worming', icon: Pill },
      { href: '/vaccinations', label: 'Vaccinations', icon: Syringe },
    ]
  },
  {
    title: 'Locations',
    collapsible: true,
    items: [
      { href: '/yards', label: 'Yards', icon: Building2 },
      { href: '/fields', label: 'Fields', icon: TreeDeciduous },
      { href: '/field-combinations', label: 'Linked Fields', icon: Link2 },
      { href: '/stables', label: 'Stables', icon: Home },
    ]
  },
  {
    title: 'Business',
    collapsible: true,
    items: [
      { href: '/owners', label: 'Owners', icon: Users },
      { href: '/invoices', label: 'Invoices', icon: FileText },
    ]
  }
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  // Track which sections are collapsed - default all open
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setCollapsedSections(prev => ({ ...prev, [title]: !prev[title] }));
  };

  // Check if any item in a section is active
  const isSectionActive = (items: typeof navSections[0]['items']) => {
    return items.some(item => {
      if (item.href === '/') return pathname === '/';
      return pathname.startsWith(item.href);
    });
  };

  useEffect(() => {
    async function loadUser() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: profile, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();
          
          if (error || !profile) {
            // Profile doesn't exist - this shouldn't happen if setup was done correctly
            // Fall back to using auth user data
            setUser({
              id: authUser.id,
              email: authUser.email || '',
              full_name: authUser.user_metadata?.full_name || null,
              role: 'staff', // Default to staff if no profile
            });
          } else {
            setUser(profile);
          }
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
      }
    }
    loadUser();
  }, []);

  // Close user menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-stone-200">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center h-16 px-6 border-b border-stone-100">
            <HopOff className="w-8 h-8 text-stone-800" />
            <span className="ml-3 text-lg font-bold text-stone-800">Equine Manager</span>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navSections.map((section, sectionIndex) => {
              const isCollapsed = section.title ? collapsedSections[section.title] : false;
              const hasActiveItem = isSectionActive(section.items);
              
              return (
                <div key={sectionIndex}>
                  {section.title && section.collapsible ? (
                    <button
                      onClick={() => toggleSection(section.title!)}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-stone-400 uppercase tracking-wider hover:text-stone-600 transition-colors"
                    >
                      <span className={hasActiveItem && isCollapsed ? 'text-stone-600' : ''}>{section.title}</span>
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  ) : section.title ? (
                    <div className="px-3 py-2 text-xs font-semibold text-stone-400 uppercase tracking-wider">
                      {section.title}
                    </div>
                  ) : null}
                  
                  {!isCollapsed && (
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`nav-link ${active ? 'nav-link-active' : ''}`}
                          >
                            <Icon className="w-5 h-5" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* User Menu - Desktop */}
          <div className="p-4 border-t border-stone-100">
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-stone-100 transition-colors"
              >
                <div className="w-8 h-8 bg-stone-200 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-stone-600" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="text-sm font-medium text-stone-800 truncate">
                    {user?.full_name || user?.email || 'User'}
                  </div>
                  <div className="text-xs text-stone-500 flex items-center gap-1">
                    {isAdmin && <Shield className="w-3 h-3" />}
                    {user?.role || 'staff'}
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-stone-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-1 bg-white rounded-lg border border-stone-200 shadow-lg py-1">
                  {isAdmin && (
                    <Link
                      href="/settings/users"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
                    >
                      <Settings className="w-4 h-4" />
                      Manage Users
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-stone-200">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center">
            <HopOff className="w-7 h-7 text-stone-800" />
            <span className="ml-2 text-base font-bold text-stone-800">Equine Manager</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="p-2 rounded-lg hover:bg-stone-100"
            >
              <User className="w-5 h-5 text-stone-600" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-stone-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile User Menu Dropdown */}
        {userMenuOpen && (
          <div className="absolute top-14 right-4 bg-white rounded-lg border border-stone-200 shadow-lg py-1 min-w-[180px] z-50">
            <div className="px-4 py-2 border-b border-stone-100">
              <div className="text-sm font-medium text-stone-800 truncate">
                {user?.full_name || user?.email || 'User'}
              </div>
              <div className="text-xs text-stone-500">{user?.role || 'staff'}</div>
            </div>
            {isAdmin && (
              <Link
                href="/settings/users"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-stone-700 hover:bg-stone-100"
              >
                <Settings className="w-4 h-4" />
                Manage Users
              </Link>
            )}
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <nav className="absolute top-14 left-0 right-0 bg-white border-b border-stone-200 shadow-lg animate-fade-in z-40 max-h-[80vh] overflow-y-auto">
            <div className="px-4 py-2 space-y-4">
              {navSections.map((section, sectionIndex) => (
                <div key={sectionIndex}>
                  {section.title && (
                    <div className="px-3 py-2 text-xs font-semibold text-stone-400 uppercase tracking-wider">
                      {section.title}
                    </div>
                  )}
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`nav-link ${active ? 'nav-link-active' : ''}`}
                        >
                          <Icon className="w-5 h-5" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="md:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 z-30">
        <div className="flex items-center justify-around py-2">
          {/* Show first 5 important items for mobile */}
          {[
            { href: '/', label: 'Home', icon: LayoutDashboard },
            { href: '/livestock', label: 'Animals', icon: HopOff },
            { href: '/calendar', label: 'Calendar', icon: Calendar },
            { href: '/health', label: 'Health', icon: Activity },
            { href: '/invoices', label: 'Invoices', icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg ${
                  active ? 'text-stone-800' : 'text-stone-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
