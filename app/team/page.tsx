"use client";

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

const fetchProjects = async () => {
  const response = await axios.get('/api/projects', { withCredentials: true });
  return response.data.projects;
};

export default function TeamPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['team'],
    queryFn: fetchProjects
  });
  const members = data?.flatMap((project: any) => project.members.map((member: any) => ({
    ...member.user,
    projectTitle: project.title,
    membershipId: member.id,
    role: member.role
  }))) || [];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Team</p>
          <h1 className="text-3xl font-semibold text-slate-950">Team members and project roles</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => <div key={idx} className="h-36 rounded-3xl bg-slate-100 animate-pulse" />)
          ) : members.length ? (
            members.map((member: any) => (
              <Card key={`${member.id}-${member.membershipId}`} className="group hover:shadow-md hover:border-blue-200">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-medium text-sm">
                      {member.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{member.name}</p>
                      <p className="text-sm text-slate-500">{member.email}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3 text-sm text-slate-600">
                    <div className="flex items-center justify-between gap-3">
                      <span>Project</span>
                      <span className="font-medium text-slate-900">{member.projectTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span>Role</span>
                      <Badge variant={member.role === 'ADMIN' ? 'info' : 'default'}>{member.role}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full rounded-3xl border-2 border-dashed border-slate-300 p-10 text-center">
              <div className="space-y-3">
                <Users className="h-12 w-12 text-slate-400 mx-auto" />
                <div>
                  <p className="text-lg font-semibold text-slate-900">No team members yet</p>
                  <p className="mt-2 text-sm text-slate-500">Members will appear once they are added to a project.</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
