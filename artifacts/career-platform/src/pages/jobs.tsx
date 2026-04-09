import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListJobs, getListJobsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, Calendar, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function Jobs() {
  const [search, setSearch] = useState("");

  const { data: jobs, isLoading } = useListJobs({
    search: search.length > 2 ? search : undefined
  }, {
    query: { queryKey: getListJobsQueryKey({ search }) }
  });

  return (
    <MainLayout>
      <PageHeader 
        title="Internal Job Board" 
        description="Explore open positions across the organization and find your next role."
      />

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search roles, departments, or skills..." 
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : jobs?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            No open positions found matching your criteria.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs?.map(job => (
            <Card key={job.id} className="hover:border-primary/40 transition-colors cursor-default">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{job.title}</h3>
                      <Badge variant="outline" className="capitalize">{job.level}</Badge>
                      {job.isActive && <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-none">Active</Badge>}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
                      <div className="flex items-center gap-1.5"><Building2 className="h-4 w-4" /> {job.department}</div>
                      <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> Internal</div>
                      <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Posted {format(new Date(job.postedDate), "MMM d, yyyy")}</div>
                    </div>
                  </div>
                  <Button>Apply Internally</Button>
                </div>

                <p className="text-muted-foreground mb-6 max-w-4xl">{job.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border/50">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.map(skill => (
                        <Badge key={skill} variant="secondary" className="bg-primary/5 text-primary hover:bg-primary/10 font-medium">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {job.preferredSkills.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Preferred Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {job.preferredSkills.map(skill => (
                          <Badge key={skill} variant="outline" className="text-muted-foreground border-dashed">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </MainLayout>
  );
}
