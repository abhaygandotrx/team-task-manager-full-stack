import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Users, BarChart3, Lock } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-16">
        {/* Hero Section */}
        <section className="grid gap-10 rounded-[2rem] bg-white p-12 shadow-lg md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="inline-block">
                <span className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Startup task management</span>
              </div>
              <h1 className="max-w-2xl text-5xl font-bold text-slate-900">
                Collaborate faster with modern project workflows.
              </h1>
              <p className="max-w-xl text-lg text-slate-600">Team Task Manager brings projects, tasks, and teams together in one clean workspace with analytics, member permissions, and real-time productivity flows.</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/signup"><Button className="text-base px-6 py-3">Create Account</Button></Link>
              <Link href="/login"><Button variant="secondary" className="text-base px-6 py-3">Login</Button></Link>
            </div>
          </div>
          <div className="grid gap-4">
            <Card className="hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white">Project health snapshot</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm text-slate-200">
                  <div className="rounded-2xl bg-slate-700/50 p-5 backdrop-blur">
                    <p className="text-2xl font-bold text-white">12 active projects</p>
                    <p className="text-slate-300">Manage timelines, tasks and member roles</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Completed tasks</span>
                      <strong className="text-white">84%</strong>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full w-5/6 rounded-full bg-gradient-to-r from-blue-500 to-blue-600" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle>Built for teams</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-slate-600">
                  <p>Task boards, member assignments, and project analytics so your team can stay aligned.</p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-blue-600" />
                      Role-based access and secure authentication
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      Project level member management
                    </li>
                    <li className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-blue-600" />
                      Task statuses, priorities, and due dates
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Features Section */}
        <section className="space-y-6">
          <div className="text-center space-y-3 mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Powerful features for your team</h2>
            <p className="text-lg text-slate-600">Everything you need to manage projects effectively</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: 'Analytics', description: 'Track progress using cards and activity logs.', icon: BarChart3 },
              { title: 'Projects', description: 'Create, update and delete team projects.', icon: Zap },
              { title: 'Tasks', description: 'Assign tasks with priority, due dates and status.', icon: Users }
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="space-y-4 group hover:shadow-lg hover:-translate-y-1">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors">
                        <Icon className="h-6 w-6 text-blue-600" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* CTA Section */}
        <section className="rounded-[2rem] bg-gradient-to-r from-blue-600 to-blue-700 p-12 text-center text-white shadow-lg">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">Start managing your projects and tasks efficiently with Team Task Manager.</p>
          <Link href="/signup"><Button className="bg-white text-blue-600 hover:bg-blue-50 text-base px-8 py-3">Get Started Free</Button></Link>
        </section>
      </div>
    </main>
  );
}
