import { Card, CardContent } from '@/components/ui/card';

export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <Card className="mx-auto max-w-3xl p-10 text-center">
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-slate-200" />
            <div className="h-5 w-3/4 rounded-xl bg-slate-200 mx-auto" />
            <div className="h-5 w-1/2 rounded-xl bg-slate-200 mx-auto" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
