"use client";

import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast-provider';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';

const fetchTasks = async () => {
  const response = await axios.get('/api/tasks', { withCredentials: true });
  return response.data.tasks;
};

export default function TasksPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['tasks', search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const response = await axios.get(`/api/tasks?${params.toString()}`, { withCredentials: true });
      return response.data.tasks;
    }
  });

  const updateTask = useMutation({
    mutationFn: async (task: any) => {
      const nextStatus = task.status === 'TODO' ? 'IN_PROGRESS' : task.status === 'IN_PROGRESS' ? 'COMPLETED' : 'TODO';
      const response = await axios.put(`/api/tasks/${task.id}`, { status: nextStatus }, { withCredentials: true });
      return response.data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      notify({ title: 'Task updated', description: 'Status changed successfully.', variant: 'success' });
    },
    onError: () => notify({ title: 'Update failed', description: 'Unable to update task.', variant: 'error' })
  });

  const filteredTasks = useMemo(() => data || [], [data]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'IN_PROGRESS':
        return <AlertCircle className="h-5 w-5 text-blue-600" />;
      default:
        return <Circle className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Tasks</p>
            <h1 className="text-3xl font-semibold text-slate-950">Your current task board</h1>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:w-auto md:grid-flow-col">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input id="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks" />
            </div>
            <div>
              <Label htmlFor="status">Filter</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="flex h-11 w-full items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All statuses</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>
        </div>
        <div className="grid gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => <div key={idx} className="h-28 rounded-3xl bg-slate-100 animate-pulse" />)
          ) : filteredTasks.length ? (
            filteredTasks.map((task: any) => (
              <Card key={task.id} className="grid gap-4 md:grid-cols-[1fr_auto] group hover:shadow-md hover:border-blue-200">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(task.status)}
                      <p className="text-lg font-semibold text-slate-900">{task.title}</p>
                    </div>
                    <Badge variant={task.status === 'COMPLETED' ? 'success' : task.status === 'IN_PROGRESS' ? 'warning' : 'default'}>{task.status.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{task.description || 'No task description provided.'}</p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                    <span>Project: {task.project.title}</span>
                    <span>Priority: {task.priority}</span>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-3">
                  <p className="text-sm text-slate-500">Assigned to <strong>{task.assignee?.name || 'Unassigned'}</strong></p>
                  <Button 
                    variant="secondary" 
                    onClick={() => updateTask.mutate(task)}
                    className="whitespace-nowrap"
                  >
                    {task.status === 'COMPLETED' ? '↶ Reopen' : task.status === 'IN_PROGRESS' ? '✓ Complete' : 'Start'}
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="rounded-3xl border-2 border-dashed border-slate-300 p-10 text-center">
              <p className="text-lg font-semibold text-slate-900">No matched tasks</p>
              <p className="mt-2 text-sm text-slate-500">Try a different filter or create tasks from your project page.</p>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
