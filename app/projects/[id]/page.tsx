"use client";

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast-provider';
import { taskInputSchema, addMemberSchema } from '@/lib/validators';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { formatDate, statusLabel } from '@/lib/utils';

interface TaskForm {
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string;
  assignedTo: string;
}

interface MemberForm {
  email: string;
  role: 'ADMIN' | 'MEMBER';
}

const fetchProject = async (id: string) => {
  const response = await axios.get(`/api/projects/${id}`, { withCredentials: true });
  return response.data.project;
};

export default function ProjectDetailsPage() {
  const params = useParams();
  const id = params?.id as string;
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchProject(id),
    enabled: Boolean(id)
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TaskForm>({
    resolver: zodResolver(taskInputSchema),
    defaultValues: { priority: 'MEDIUM', assignedTo: '' }
  });

  const { register: registerMember, handleSubmit: handleSubmitMember, reset: resetMember, formState: { errors: memberErrors, isSubmitting: memberPending } } = useForm<MemberForm>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { role: 'MEMBER' }
  });

  const addTask = useMutation({
    mutationFn: async (payload: any) => {
      const response = await axios.post('/api/tasks', { ...payload, projectId: id }, { withCredentials: true });
      return response.data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      notify({ title: 'Task added', description: 'Task created successfully.', variant: 'success' });
      reset();
    },
    onError: () => notify({ title: 'Create failed', description: 'Unable to add task.', variant: 'error' })
  });

  const addMember = useMutation({
    mutationFn: async (payload: MemberForm) => {
      const response = await axios.post(`/api/projects/${id}/members`, payload, { withCredentials: true });
      return response.data.member;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      notify({ title: 'Member added', description: 'Team member has been added.', variant: 'success' });
      resetMember();
    },
    onError: () => notify({ title: 'Invite failed', description: 'Unable to add this member.', variant: 'error' })
  });

  if (isLoading) {
    return <AppShell><div className="p-6">Loading project...</div></AppShell>;
  }

  const project = data;
  const boardTasks = project?.tasks || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.3em] text-brand-600">Project details</p>
          <h1 className="text-3xl font-semibold text-slate-950">{project?.title}</h1>
          <p className="max-w-2xl text-slate-600">{project?.description}</p>
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Kanban board</CardTitle>
                <p className="text-sm text-slate-500">Drag tasks between statuses and keep the team on track.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {['TODO', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
                  <div key={status} className="space-y-4 rounded-3xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">{statusLabel(status)}</p>
                      <span className="text-xs text-slate-500">{boardTasks.filter((task: any) => task.status === status).length}</span>
                    </div>
                    <div className="space-y-3">
                      {boardTasks.filter((task: any) => task.status === status).map((task: any) => (
                        <div key={task.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-semibold text-slate-900">{task.title}</p>
                            <Badge variant={task.priority === 'HIGH' ? 'danger' : task.priority === 'LOW' ? 'success' : 'warning'}>{task.priority}</Badge>
                          </div>
                          <p className="mt-2 text-sm text-slate-600">{task.description || 'No description'}</p>
                          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                            <span>{task.assignee?.name || 'Unassigned'}</span>
                            <span>{task.dueDate ? formatDate(task.dueDate) : 'No due date'}</span>
                          </div>
                        </div>
                      ))}
                      {!boardTasks.some((task: any) => task.status === status) && <p className="text-sm text-slate-500">No tasks</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <Card className="space-y-4">
              <CardHeader>
                <CardTitle>Add task</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={handleSubmit((data) => addTask.mutate(data))}>
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" {...register('title')} />
                    {errors.title && <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" rows={4} {...register('description')} />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <select id="priority" className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" {...register('priority')}>
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="dueDate">Due date</Label>
                    <Input id="dueDate" type="date" {...register('dueDate')} />
                  </div>
                  <div>
                    <Label htmlFor="assignedTo">Assign to</Label>
                    <select id="assignedTo" className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" {...register('assignedTo')}>
                      <option value="">Unassigned</option>
                      {project.members.map((member: any) => (
                        <option key={member.id} value={member.user.id}>{member.user.name}</option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>Create task</Button>
                </form>
              </CardContent>
            </Card>
            <Card className="space-y-4">
              <CardHeader>
                <CardTitle>Team members</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {project.members.map((member: any) => (
                  <div key={member.id} className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="font-medium text-slate-900">{member.user.name}</p>
                    <p>{member.user.email}</p>
                    <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-600">{member.role}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="space-y-4">
              <CardHeader>
                <CardTitle>Invite member</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={handleSubmitMember((data) => addMember.mutate(data))}>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" {...registerMember('email')} />
                    {memberErrors.email && <p className="mt-2 text-sm text-rose-600">{memberErrors.email.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <select id="role" className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" {...registerMember('role')}>
                      <option value="MEMBER">Member</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <Button type="submit" className="w-full" disabled={memberPending}>Invite member</Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
