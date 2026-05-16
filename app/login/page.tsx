"use client";

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useToast } from '@/components/ui/toast-provider';
import { loginSchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { LogIn } from 'lucide-react';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { notify } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await axios.post('/api/auth/login', data, { withCredentials: true });
      router.push('/dashboard');
    } catch (error: any) {
      notify({ title: 'Login failed', description: error.response?.data?.error || 'Unable to login', variant: 'error' });
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 px-6 py-10 flex items-center justify-center">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-3 mb-8">
          <div className="flex justify-center">
            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 px-4 py-2 text-lg font-bold text-white shadow-lg">TTM</div>
          </div>
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.25em] text-blue-600 font-semibold">Welcome back</p>
            <h1 className="text-3xl font-bold text-slate-900">Login to your workspace</h1>
            <p className="text-sm text-slate-600">Access your active projects, assigned tasks, and team insights.</p>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-lg border border-slate-200">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <Label htmlFor="email" className="font-semibold text-slate-900">Email</Label>
              <Input id="email" type="email" placeholder="admin@teamtask.com" {...register('email')} className="mt-2" />
              {errors.email && <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" className="font-semibold text-slate-900">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" {...register('password')} className="mt-2" />
              {errors.password && <p className="mt-2 text-sm text-rose-600">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full py-3 text-base flex items-center justify-center gap-2" disabled={isSubmitting}>
              <LogIn className="h-4 w-4" />
              Sign in
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          New to the app? <Link href="/signup" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
