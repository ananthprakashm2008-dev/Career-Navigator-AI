import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useGetRecommendations, getGetRecommendationsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Map, BookOpen, Briefcase, Target, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Recommendations() {
  const { user } = useAuth();
  const employeeId = user?.employeeId || 0;

  const { data: recs, isLoading } = useGetRecommendations(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetRecommendationsQueryKey(employeeId) }
  });

  if (!employeeId) return <MainLayout><div className="p-8">No employee profile linked to this account.</div></MainLayout>;

  return (
    <MainLayout>
      <PageHeader 
        title="AI Recommendations" 
        description="Personalized career paths, courses, and internal opportunities based on your profile."
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : !recs ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No recommendations generated. Ensure your profile has skills and career goals filled out.
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="paths" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="paths" className="flex items-center gap-2">
              <Map className="h-4 w-4" /> Career Paths
            </TabsTrigger>
            <TabsTrigger value="courses" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Recommended Courses
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Internal Roles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="paths" className="space-y-4">
            {recs.careerPaths?.map((path, i) => (
              <Card key={i} className="overflow-hidden border-primary/10">
                <div className="bg-primary/5 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-primary/10">
                  <div>
                    <h3 className="text-xl font-bold">{path.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">Est. Timeline: {path.timelineMonths} months</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-2xl font-bold text-primary">{path.matchScore}%</span>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Match Score</span>
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-foreground mb-6">{path.description}</p>
                  
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Key Skills Required</h4>
                    <div className="flex flex-wrap gap-2">
                      {path.requiredSkills.map(skill => (
                        <Badge key={skill} variant="secondary" className="px-3 py-1">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="courses" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recs.courses?.map((course, i) => (
                <Card key={i} className="flex flex-col h-full">
                  <CardHeader>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                        {course.relevanceScore}% Relevant
                      </Badge>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">{course.duration}</span>
                    </div>
                    <CardTitle className="text-lg line-clamp-2 leading-tight">{course.title}</CardTitle>
                    <CardDescription className="font-medium text-foreground">{course.provider}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="p-3 bg-muted/50 rounded-md text-sm italic text-muted-foreground border-l-2 border-primary">
                      "{course.reason}"
                    </div>
                  </CardContent>
                  <div className="p-6 pt-0 mt-auto">
                    <Button variant="outline" className="w-full" asChild>
                      <a href={course.url || "#"} target="_blank" rel="noopener noreferrer">
                        View Course <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            <div className="flex justify-center mt-6">
              <Button variant="ghost" asChild>
                <Link href="/courses">Browse all courses <ArrowRight className="h-4 w-4 ml-2" /></Link>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="jobs" className="space-y-4">
            {recs.jobs?.map((job, i) => (
              <Card key={i}>
                <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold">{job.title}</h3>
                      <Badge variant="outline">{job.department}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Target className="h-4 w-4" />
                        <span className="font-medium text-foreground">{job.matchScore}% Match</span>
                      </div>
                    </div>
                    
                    {job.missingSkills.length > 0 && (
                      <div className="mt-4">
                        <span className="text-xs font-medium text-muted-foreground uppercase mr-2">Skills to develop:</span>
                        <div className="inline-flex flex-wrap gap-1">
                          {job.missingSkills.map(skill => (
                            <span key={skill} className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded border border-destructive/20">{skill}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button asChild>
                    <Link href="/jobs">View Job Board</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      )}
    </MainLayout>
  );
}
