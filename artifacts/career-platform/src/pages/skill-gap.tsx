import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useGetSkillGapAnalysis, getGetSkillGapAnalysisQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowUpCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function SkillGap() {
  const { user } = useAuth();
  const employeeId = user?.employeeId || 0;

  const { data: gaps, isLoading } = useGetSkillGapAnalysis(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetSkillGapAnalysisQueryKey(employeeId) }
  });

  if (!employeeId) return <MainLayout><div className="p-8">No employee profile linked to this account.</div></MainLayout>;

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'high': return 'text-orange-600 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20';
      case 'low': return 'text-blue-600 bg-blue-500/10 border-blue-500/20';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getImportanceIcon = (importance: string) => {
    switch (importance) {
      case 'critical': return <AlertCircle className="h-4 w-4" />;
      case 'high': return <ArrowUpCircle className="h-4 w-4" />;
      case 'medium': return <ArrowUpCircle className="h-4 w-4" />;
      case 'low': return <CheckCircle2 className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <MainLayout>
      <PageHeader 
        title="Skill Gap Analysis" 
        description="Identify and prioritize the skills you need to reach your career goals."
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : !gaps || gaps.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No skill gaps identified. You seem perfectly aligned with your career goals!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-destructive/5 border-destructive/20">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-destructive">{gaps.filter(g => g.importance === 'critical').length}</div>
                <div className="text-sm font-medium text-destructive/80 mt-1">Critical Gaps</div>
              </CardContent>
            </Card>
            <Card className="bg-orange-500/5 border-orange-500/20">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-orange-600">{gaps.filter(g => g.importance === 'high').length}</div>
                <div className="text-sm font-medium text-orange-600/80 mt-1">High Priority</div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/5 border-yellow-500/20">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-yellow-600">{gaps.filter(g => g.importance === 'medium').length}</div>
                <div className="text-sm font-medium text-yellow-600/80 mt-1">Medium Priority</div>
              </CardContent>
            </Card>
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="p-6">
                <div className="text-3xl font-bold text-blue-600">{gaps.filter(g => g.importance === 'low').length}</div>
                <div className="text-sm font-medium text-blue-600/80 mt-1">Low Priority</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Detailed Analysis</CardTitle>
              <CardDescription>Breakdown of all identified skill gaps based on your goals and recommendations.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {gaps.sort((a, b) => {
                  const order: Record<string, number> = { 'critical': 0, 'high': 1, 'medium': 2, 'low': 3 };
                  return (order[a.importance] ?? 99) - (order[b.importance] ?? 99);
                }).map((gap, i) => {
                  const current = gap.currentLevel || 0;
                  const required = gap.requiredLevel;
                  const percent = Math.min(100, Math.max(0, (current / required) * 100));
                  
                  return (
                    <div key={i} className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
                      <div className="w-full md:w-1/3 space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-lg">{gap.skillName}</h4>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{gap.category}</span>
                        </div>
                        <Badge variant="outline" className={`capitalize border ${getImportanceColor(gap.importance)} flex w-fit items-center gap-1.5 px-2 py-0.5`}>
                          {getImportanceIcon(gap.importance)} {gap.importance} Priority
                        </Badge>
                      </div>
                      
                      <div className="w-full md:w-1/3 space-y-2 flex-1">
                        <div className="flex justify-between text-sm font-medium">
                          <span className="text-muted-foreground">Current: Level {current}</span>
                          <span className="text-foreground">Goal: Level {required}</span>
                        </div>
                        <div className="relative h-2.5 w-full bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
                              gap.importance === 'critical' ? 'bg-destructive' : 
                              gap.importance === 'high' ? 'bg-orange-500' : 'bg-primary'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <div className="w-full md:w-auto flex justify-end">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/courses?skill=${encodeURIComponent(gap.skillName)}`}>
                            Find Courses <ChevronRight className="ml-1 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}
