"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { projectSchema } from '@/lib/validators';
import { useToast } from '@/components/ui/toast-provider';
import Link from 'next/link';
import { Plus, Folder } from 'lucide-react';

interface ProjectForm {
  title: string;
  description: string;
}

const fetchProjects = async () => {
  const response = await axios.get('/api/projects', { withCredentials: true });
  return response.data.projects;
};

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects
  });
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProjectForm>({ resolver: zodResolver(projectSchema) });

  const createProject = useMutation({
    mutationFn: async (payload: ProjectForm) => {
      const response = await axios.post('/api/projects', payload, { withCredentials: true });
      return response.data.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setOpen(false);
      reset();
      notify({ title: 'Project created', description: 'Your new project is ready.', variant: 'success' });
    },
    onError: () => {
      notify({ title: 'Project creation failed', description: 'Please check your inputs.', variant: 'error' });
    }
  });

  const onSubmit = (values: ProjectForm) => createProject.mutate(values);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Projects</p>
            <h1 className="text-3xl font-semibold text-slate-950">Manage your team projects</h1>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New project</DialogTitle>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" {...register('title')} />
                  {errors.title && <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p>}
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" {...register('description')} />
                  {errors.description && <p className="mt-2 text-sm text-rose-600">{errors.description.message}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>Create project</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-40 rounded-3xl bg-slate-100 animate-pulse" />
            ))
          ) : data?.length ? (
            data.map((project: any) => (
              <Card key={project.id} className="space-y-4 group hover:shadow-xl hover:-translate-y-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Folder className="h-5 w-5 text-blue-600" />
                      <p className="text-xl font-semibold text-slate-900">{project.title}</p>
                    </div>
                    <p className="text-sm text-slate-600">{project.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>{project.tasks.length} tasks</span>
                  <span>{project.members.length} members</span>
                </div>
                <Link href={`/projects/${project.id}`} className="inline-flex text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
                  View project →
                </Link>
              </Card>
            ))
          ) : (
            <Card className="col-span-full rounded-3xl border-2 border-dashed border-slate-300 p-12 text-center">
              <div className="space-y-3">
                <Folder className="h-12 w-12 text-slate-400 mx-auto" />
                <div>
                  <p className="text-lg font-semibold text-slate-900">No projects yet</p>
                  <p className="mt-2 text-sm text-slate-500">Create your first project to organize tasks and invite members.</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
