"use client";

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

const fetchMe = async () => {
  const response = await axios.get('/api/auth/me', { withCredentials: true });
  return response.data.user;
};

export default function SettingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe
  });

  const handleLogout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true });
    window.location.href = '/login';
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Profile settings</p>
          <h1 className="text-3xl font-semibold text-slate-950">Your account details</h1>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-5 w-48 rounded-xl bg-slate-200" />
                <div className="h-5 w-32 rounded-xl bg-slate-200" />
                <div className="h-5 w-40 rounded-xl bg-slate-200" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="grid gap-2 md:grid-cols-3">
                    <span className="font-medium text-slate-900">Name</span>
                    <span className="text-slate-600">{data?.name}</span>
                  </div>
                  <div className="grid gap-2 md:grid-cols-3">
                    <span className="font-medium text-slate-900">Email</span>
                    <span className="text-slate-600">{data?.email}</span>
                  </div>
                  <div className="grid gap-2 md:grid-cols-3">
                    <span className="font-medium text-slate-900">Role</span>
                    <span className="inline-block text-sm font-medium text-slate-900 bg-blue-100 text-blue-700 px-3 py-1 rounded-full w-fit">
                      {data?.role}
                    </span>
                  </div>
                </div>
                <div className="border-t border-slate-200 pt-6">
                  <Button 
                    onClick={handleLogout}
                    variant="secondary"
                    className="flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
