"use client";

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AnalyticsCard } from '@/components/layout/dashboard-card';
import { Badge } from '@/components/ui/badge';
import { formatDate, statusLabel } from '@/lib/utils';

const fetchDashboard = async () => {
  const [projectsRes, tasksRes] = await Promise.all([
    axios.get('/api/projects', { withCredentials: true }),
    axios.get('/api/tasks', { withCredentials: true })
  ]);
  return {
    projects: projectsRes.data.projects,
    tasks: tasksRes.data.tasks
  };
};

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard
  });

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-6">
          <div className="space-y-3 animate-pulse">
            <div className="h-6 w-32 rounded-lg bg-slate-200" />
            <div className="h-8 w-64 rounded-lg bg-slate-200" />
            <div className="h-4 w-96 rounded-lg bg-slate-100" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  const tasks = data?.tasks || [];
  const totalTasks = tasks.length;
  const completed = tasks.filter((task: any) => task.status === 'COMPLETED').length;
  const overdue = tasks.filter((task: any) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED').length;
  const pending = tasks.filter((task: any) => task.status !== 'COMPLETED').length;
  const progress = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Dashboard</p>
            <h1 className="text-3xl font-semibold text-slate-950">Team performance overview</h1>
            <p className="mt-2 text-sm text-slate-600">Insights for projects, tasks and team activity.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <AnalyticsCard label="Total tasks" value={`${totalTasks}`} description="Tasks across your assigned projects." />
          <AnalyticsCard label="Completed" value={`${completed}`} description="Tasks finished by your team." />
          <AnalyticsCard label="Overdue" value={`${overdue}`} description="Tasks that need immediate attention." />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Task status breakdown</CardTitle>
                <p className="text-sm text-slate-500">Update progress or assign new tasks from the tasks page.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {['TODO', 'IN_PROGRESS', 'COMPLETED'].map((status) => {
                  const count = tasks.filter((task: any) => task.status === status).length;
                  return (
                    <div key={status} className="space-y-2">
                      <div className="flex items-center justify-between text-sm text-slate-600">
                        <span>{statusLabel(status)}</span>
                        <span>{count} tasks</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                          style={{ width: `${totalTasks ? Math.round((count / totalTasks) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Project progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(data?.projects || []).length > 0 ? (
                  (data?.projects || []).map((project: any) => {
                    const projectCompleted = project.tasks.filter((task: any) => task.status === 'COMPLETED').length;
                    const projectTotal = project.tasks.length;
                    const percent = projectTotal ? Math.round((projectCompleted / projectTotal) * 100) : 0;
                    return (
                      <div key={project.id} className="space-y-2 rounded-3xl bg-slate-50 p-4 transition-all duration-200 hover:bg-slate-100">
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-medium text-slate-900">{project.title}</p>
                          <Badge variant={projectTotal === 0 ? 'info' : percent === 100 ? 'success' : 'warning'}>
                            {percent}%
                          </Badge>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-slate-500">No projects yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent activity</CardTitle>
              <p className="text-sm text-slate-500">Latest actions from your projects and collaborators.</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {((data?.projects || []).flatMap((project: any) => project.activityLogs) || []).slice(0, 5).length > 0 ? (
                ((data?.projects || []).flatMap((project: any) => project.activityLogs) || []).slice(0, 5).map((activity: any) => (
                  <div key={activity.id} className="rounded-3xl border border-slate-200 p-4 transition-all duration-200 hover:bg-slate-50">
                    <p className="text-sm text-slate-700">{activity.action}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>{activity.user.name}</span>
                      <span>{formatDate(activity.createdAt)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-center">
                  <p className="text-sm text-slate-500">No activity yet. Add a task or invite team members to begin.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
