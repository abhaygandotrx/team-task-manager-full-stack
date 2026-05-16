import { Navbar } from './navbar';
import { Sidebar } from './sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="grid min-h-[calc(100vh-72px)] grid-cols-1 xl:grid-cols-[18rem_1fr]">
        <Sidebar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
