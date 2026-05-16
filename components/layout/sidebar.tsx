import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LucideIcon, Home, Layers, ClipboardList, Users, Settings, BarChart3 } from 'lucide-react';

const navItems: Array<{ label: string; href: string; icon: LucideIcon }> = [
  { label: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { label: 'Projects', href: '/projects', icon: Layers },
  { label: 'Tasks', href: '/tasks', icon: ClipboardList },
  { label: 'Team', href: '/team', icon: Users },
  { label: 'Settings', href: '/settings', icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 flex-col gap-6 border-r border-slate-200 bg-gradient-to-b from-slate-50 to-white px-6 py-8 xl:flex">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Workspace</p>
        <h1 className="text-2xl font-semibold text-slate-900">Team Task Manager</h1>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-white text-slate-900 shadow-card'
                  : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
              }`}
            >
              <item.icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
