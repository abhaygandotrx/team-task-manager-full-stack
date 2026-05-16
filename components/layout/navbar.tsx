"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getInitials } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import axios from 'axios';

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    axios
      .get('/api/auth/me', { withCredentials: true })
      .then((response) => setUser(response.data.user))
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true });
    window.location.href = '/login';
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-slate-200 bg-white/80 px-6 py-4 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-4 text-slate-900">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 px-3 py-2 text-sm font-semibold text-white shadow-md">TTM</div>
        <div>
          <p className="text-sm font-semibold">Team Task Manager</p>
          <p className="text-xs text-slate-500">Organize projects with fast collaboration</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700 transition-all duration-200 hover:bg-slate-200">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-medium">
              {getInitials(user.name)}
            </span>
            <div className="leading-tight">
              <p className="font-medium">{user.name}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{user.role}</p>
            </div>
          </div>
        )}
        <Button variant="secondary" onClick={handleLogout} className="transition-all duration-200">Logout</Button>
      </div>
    </header>
  );
}
