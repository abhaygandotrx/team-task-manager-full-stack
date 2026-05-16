import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface AnalyticsCardProps {
  label: string;
  value: string;
  description: string;
}

export function AnalyticsCard({ label, value, description }: AnalyticsCardProps) {
  return (
    <Card className="space-y-4 hover:-translate-y-1 hover:shadow-lg">
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold text-slate-900">{value}</p>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </CardContent>
    </Card>
  );
}
