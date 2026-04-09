import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { 
  useGetEmployee, 
  getGetEmployeeQueryKey,
  useGetEmployeeSkills,
  getGetEmployeeSkillsQueryKey,
  useGetEmployeePerformance,
  getGetEmployeePerformanceQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { Briefcase, Building2, GraduationCap, MapPin, Mail, Calendar, Activity } from "lucide-react";
import { useParams } from "wouter";

export default function EmployeeDetail() {
  const params = useParams();
  const employeeId = parseInt(params.id || "0", 10);

  const { data: employee, isLoading: isEmpLoading } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) }
  });

  const { data: skills, isLoading: isSkillsLoading } = useGetEmployeeSkills(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeSkillsQueryKey(employeeId) }
  });

  const { data: performance, isLoading: isPerfLoading } = useGetEmployeePerformance(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeePerformanceQueryKey(employeeId) }
  });

  if (isEmpLoading) {
    return (
      <MainLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </MainLayout>
    );
  }

  if (!employee) {
    return <MainLayout><div className="p-8">Employee not found.</div></MainLayout>;
  }

  return (
    <MainLayout>
      <div className="mb-8 p-8 bg-card border border-border rounded-xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
          <div className="h-24 w-24 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-4xl border-2 border-primary/20 shrink-0">
            {employee.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">{employee.name}</h1>
            <p className="text-xl text-muted-foreground mt-1">{employee.position}</p>
            
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-foreground/80">
              <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md"><Building2 className="h-4 w-4" /> {employee.department}</div>
              <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md capitalize"><Briefcase className="h-4 w-4" /> {employee.level}</div>
              <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md"><Mail className="h-4 w-4" /> {employee.email}</div>
              <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1 rounded-md"><Calendar className="h-4 w-4" /> {employee.yearsOfExperience} yrs exp</div>
            </div>
          </div>
          <div className="flex flex-col items-center bg-muted/50 p-4 rounded-xl border border-border/50 min-w-32">
            <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">Score</span>
            <span className="text-4xl font-black text-primary">{employee.performanceScore?.toFixed(1) || 'N/A'}</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="skills" className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="skills" className="px-6">Skills & Competencies</TabsTrigger>
          <TabsTrigger value="performance" className="px-6">Performance History</TabsTrigger>
          <TabsTrigger value="goals" className="px-6">Career Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Skill Matrix</CardTitle>
              <CardDescription>Tracked skills and proficiency levels</CardDescription>
            </CardHeader>
            <CardContent>
              {isSkillsLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading skills...</div>
              ) : skills && skills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {skills.map(skill => (
                    <div key={skill.id} className="flex justify-between items-center p-4 border rounded-lg bg-card shadow-sm hover:border-primary/20 transition-colors">
                      <div>
                        <div className="font-bold text-lg">{skill.skillName}</div>
                        <div className="text-sm font-medium text-muted-foreground">{skill.category}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge className="bg-primary text-primary-foreground font-bold px-3 py-1">Level {skill.proficiency}</Badge>
                        <span className="text-xs text-muted-foreground">{skill.yearsUsed} yrs exp</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground border rounded-lg border-dashed">
                  No skills tracked for this employee.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Review History</CardTitle>
              <CardDescription>Past performance reviews and scores</CardDescription>
            </CardHeader>
            <CardContent>
               {isPerfLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading performance data...</div>
              ) : performance && performance.length > 0 ? (
                <div className="space-y-6">
                  {performance.map((review, i) => (
                    <div key={review.id} className={`p-6 border rounded-xl ${i === 0 ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <div className="font-bold text-lg flex items-center gap-2">
                            Review Cycle <Badge variant="outline">{format(new Date(review.reviewDate), "MMMM yyyy")}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">Reviewer: {review.reviewer}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-black text-primary">{review.overallScore.toFixed(1)}</div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Overall Score</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-card p-3 rounded-lg border shadow-sm">
                          <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">Technical</div>
                          <div className="text-xl font-bold">{review.technicalScore.toFixed(1)}</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg border shadow-sm">
                          <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">Communication</div>
                          <div className="text-xl font-bold">{review.communicationScore.toFixed(1)}</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg border shadow-sm">
                          <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">Leadership</div>
                          <div className="text-xl font-bold">{review.leadershipScore.toFixed(1)}</div>
                        </div>
                      </div>

                      {review.comments && (
                        <div className="bg-muted/50 p-4 rounded-lg text-sm border-l-2 border-primary italic">
                          "{review.comments}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground border rounded-lg border-dashed">
                  No performance reviews on record.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals">
          <Card>
            <CardHeader>
              <CardTitle>Career Aspirations</CardTitle>
            </CardHeader>
            <CardContent>
              {employee.careerGoals ? (
                <div className="p-6 bg-card border rounded-lg shadow-sm text-lg leading-relaxed">
                  {employee.careerGoals}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground border rounded-lg border-dashed">
                  Career goals not set.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
}
