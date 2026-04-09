import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { 
  useGetAnalyticsOverview, 
  getGetAnalyticsOverviewQueryKey,
  useGetDepartmentBreakdown,
  getGetDepartmentBreakdownQueryKey,
  useGetSkillGapAnalytics,
  getGetSkillGapAnalyticsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, Target, Activity, AlertTriangle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Analytics() {
  const { data: overview, isLoading: isOverviewLoading } = useGetAnalyticsOverview({
    query: { queryKey: getGetAnalyticsOverviewQueryKey() }
  });

  const { data: deptBreakdown, isLoading: isDeptLoading } = useGetDepartmentBreakdown({
    query: { queryKey: getGetDepartmentBreakdownQueryKey() }
  });

  const { data: skillGaps, isLoading: isGapsLoading } = useGetSkillGapAnalytics({
    query: { queryKey: getGetSkillGapAnalyticsQueryKey() }
  });

  if (isOverviewLoading || isDeptLoading || isGapsLoading) {
    return (
      <MainLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </MainLayout>
    );
  }

  if (!overview) return null;

  return (
    <MainLayout>
      <PageHeader 
        title="Organization Analytics" 
        description="Bird's eye view of skills, performance, and talent gaps across the company."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Headcount</p>
                <p className="text-3xl font-bold">{overview.totalEmployees}</p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Avg Performance</p>
                <p className="text-3xl font-bold">{overview.avgPerformanceScore.toFixed(1)}</p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Activity className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Skills Tracked</p>
                <p className="text-3xl font-bold">{overview.totalSkillsTracked}</p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Target className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-primary uppercase tracking-wider mb-1">Open Positions</p>
                <p className="text-3xl font-bold text-primary">{overview.openPositions}</p>
              </div>
              <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance Trend</CardTitle>
            <CardDescription>Average organization performance over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overview.performanceTrend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dx={-10} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" dataKey="avgScore" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, fill: 'hsl(var(--primary))', strokeWidth: 0}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Headcount by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.departmentDistribution} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                  <YAxis dataKey="department" type="category" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 500}} />
                  <RechartsTooltip 
                    cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Org-Wide Skill Gaps</CardTitle>
            <CardDescription>Most critical skills missing across the company</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Skill</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead className="text-right">Employees</TableHead>
                  <TableHead className="text-right">Avg Lvl</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {skillGaps?.map((gap, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{gap.skillName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        gap.gapSeverity === 'critical' ? 'border-destructive text-destructive' :
                        gap.gapSeverity === 'high' ? 'border-orange-500 text-orange-600' :
                        'border-muted-foreground text-muted-foreground'
                      }>
                        {gap.gapSeverity}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{gap.employeesWithSkill}</TableCell>
                    <TableCell className="text-right">{gap.avgProficiency.toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Health</CardTitle>
            <CardDescription>Key metrics broken down by department</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="text-right">Gaps</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deptBreakdown?.map((dept, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="font-medium">{dept.department}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                        Top: {dept.topSkills.join(", ")}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">{dept.avgPerformance.toFixed(1)}</TableCell>
                    <TableCell className="text-right text-destructive font-medium">{dept.skillGaps}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

    </MainLayout>
  );
}
