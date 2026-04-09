import { useAuth } from "@/hooks/use-auth";
import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useGetAnalyticsOverview, getGetAnalyticsOverviewQueryKey, useGetRecommendations, getGetRecommendationsQueryKey, useGetEmployee, getGetEmployeeQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, Activity, Map, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

function EmployeeDashboard({ employeeId }: { employeeId: number }) {
  const { data: employee } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) }
  });

  const { data: recommendations } = useGetRecommendations(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetRecommendationsQueryKey(employeeId) }
  });

  if (!employee) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Current Level</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{employee.level}</div>
            <p className="text-sm text-muted-foreground mt-1">{employee.position} • {employee.department}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Performance Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employee.performanceScore || 'N/A'}<span className="text-muted-foreground text-sm font-normal">/5.0</span></div>
            <p className="text-sm text-muted-foreground mt-1">Latest review cycle</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Tracked Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employee.skills?.length || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">Across multiple domains</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-5 w-5 text-primary" /> Top Career Path
            </CardTitle>
            <CardDescription>Based on your current skill profile and goals</CardDescription>
          </CardHeader>
          <CardContent>
            {recommendations?.careerPaths && recommendations.careerPaths.length > 0 ? (
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg border border-border">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{recommendations.careerPaths[0].title}</h3>
                    <div className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium border border-primary/20">
                      {recommendations.careerPaths[0].matchScore}% Match
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{recommendations.careerPaths[0].description}</p>
                  <div className="space-y-2">
                    <div className="text-xs font-medium uppercase text-muted-foreground">Required Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {recommendations.careerPaths[0].requiredSkills.slice(0, 4).map(skill => (
                         <span key={skill} className="text-xs bg-card border border-border px-2 py-1 rounded-md">{skill}</span>
                      ))}
                      {recommendations.careerPaths[0].requiredSkills.length > 4 && (
                        <span className="text-xs bg-card border border-border px-2 py-1 rounded-md text-muted-foreground">+{recommendations.careerPaths[0].requiredSkills.length - 4} more</span>
                      )}
                    </div>
                  </div>
                </div>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/recommendations">View All Paths <ArrowRight className="h-4 w-4 ml-2" /></Link>
                </Button>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground p-4 text-center border rounded-md border-dashed">No paths available yet. Update your skills and goals.</div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> Critical Skill Gaps
            </CardTitle>
            <CardDescription>Prioritize these to reach your next career milestone</CardDescription>
          </CardHeader>
          <CardContent>
             {recommendations?.skillGaps && recommendations.skillGaps.length > 0 ? (
               <div className="space-y-4">
                 {recommendations.skillGaps.slice(0, 3).map(gap => (
                   <div key={gap.skillName} className="space-y-2">
                     <div className="flex justify-between text-sm">
                       <span className="font-medium">{gap.skillName}</span>
                       <span className="text-muted-foreground">Lvl {gap.currentLevel || 0} → {gap.requiredLevel}</span>
                     </div>
                     <Progress value={((gap.currentLevel || 0) / gap.requiredLevel) * 100} className="h-2" />
                   </div>
                 ))}
                 <Button asChild variant="outline" className="w-full mt-4">
                  <Link href="/skill-gap">Analyze Gaps <ArrowRight className="h-4 w-4 ml-2" /></Link>
                </Button>
               </div>
             ) : (
               <div className="text-sm text-muted-foreground p-4 text-center border rounded-md border-dashed">No critical gaps identified right now.</div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { data: analytics } = useGetAnalyticsOverview({
    query: { queryKey: getGetAnalyticsOverviewQueryKey() }
  });

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Total Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              {analytics.totalEmployees}
              <Users className="h-5 w-5 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Avg Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              {analytics.avgPerformanceScore.toFixed(1)}
              <Activity className="h-5 w-5 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Skills Tracked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              {analytics.totalSkillsTracked}
              <Target className="h-5 w-5 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Goal Alignment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {Math.round((analytics.employeesWithGoals / analytics.totalEmployees) * 100) || 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Skill Categories</CardTitle>
            <CardDescription>Distribution of skills across the organization</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {analytics.topSkillCategories.map(cat => (
                  <div key={cat.category} className="flex items-center">
                    <div className="w-32 text-sm font-medium truncate pr-4">{cat.category}</div>
                    <div className="flex-1">
                      <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${Math.min((cat.count / analytics.totalSkillsTracked) * 100 * 3, 100)}%` }} />
                      </div>
                    </div>
                    <div className="w-12 text-right text-sm text-muted-foreground">{cat.count}</div>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
        
        <Card className="bg-primary text-primary-foreground border-none">
          <CardHeader>
            <CardTitle className="text-primary-foreground">Quick Actions</CardTitle>
            <CardDescription className="text-primary-foreground/70">Manage the platform</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="grid grid-cols-2 gap-4">
                <Button asChild variant="secondary" className="justify-start h-auto py-4">
                  <Link href="/analytics"><BarChart3 className="mr-2 h-4 w-4" /> View Full Analytics</Link>
                </Button>
                <Button asChild variant="secondary" className="justify-start h-auto py-4">
                  <Link href="/employees"><Users className="mr-2 h-4 w-4" /> Employee Directory</Link>
                </Button>
                <Button asChild variant="secondary" className="justify-start h-auto py-4">
                  <Link href="/market-trends"><TrendingUp className="mr-2 h-4 w-4" /> Market Trends</Link>
                </Button>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const isHRAdmin = user?.role === "hr" || user?.role === "admin";

  return (
    <MainLayout>
      <PageHeader 
        title={`Welcome back, ${user?.name.split(' ')[0]}`} 
        description="Here is your career intelligence overview for today."
      />
      {isHRAdmin ? <AdminDashboard /> : <EmployeeDashboard employeeId={user?.employeeId || 0} />}
    </MainLayout>
  );
}

// Need imports for icons above, adding them
import { BarChart3, TrendingUp } from "lucide-react";
