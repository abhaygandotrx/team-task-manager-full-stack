"use client";

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useToast } from '@/components/ui/toast-provider';
import { signupSchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';

interface SignupForm {
  name: string;
  email: string;
  password: string;
}

export default function SignupPage() {
  const router = useRouter();
  const { notify } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: SignupForm) => {
    try {
      await axios.post('/api/auth/signup', data, { withCredentials: true });
      router.push('/dashboard');
    } catch (error: any) {
      notify({ title: 'Signup failed', description: error.response?.data?.error || 'Unable to create account', variant: 'error' });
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
            <p className="text-sm uppercase tracking-[0.25em] text-blue-600 font-semibold">Create an account</p>
            <h1 className="text-3xl font-bold text-slate-900">Get started with your team</h1>
            <p className="text-sm text-slate-600">Join as a member and collaborate on projects seamlessly.</p>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-lg border border-slate-200">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <Label htmlFor="name" className="font-semibold text-slate-900">Full name</Label>
              <Input id="name" type="text" placeholder="John Doe" {...register('name')} className="mt-2" />
              {errors.name && <p className="mt-2 text-sm text-rose-600">{errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="email" className="font-semibold text-slate-900">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" {...register('email')} className="mt-2" />
              {errors.email && <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" className="font-semibold text-slate-900">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" {...register('password')} className="mt-2" />
              {errors.password && <p className="mt-2 text-sm text-rose-600">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full py-3 text-base flex items-center justify-center gap-2" disabled={isSubmitting}>
              <UserPlus className="h-4 w-4" />
              Create account
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          Already registered? <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">Login</Link>
        </p>
      </div>
    </main>
  );
}
