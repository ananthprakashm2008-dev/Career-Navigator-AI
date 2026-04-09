import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListCourses, getListCoursesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Clock, Star, ExternalLink, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useDebounce } from "@/hooks/use-debounce"; // We need to create this

export default function Courses() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  
  const { data: courses, isLoading } = useListCourses({
    search: search.length > 2 ? search : undefined,
    category: category !== "all" ? category : undefined
  }, {
    query: { queryKey: getListCoursesQueryKey({ search, category }) }
  });

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'beginner': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'intermediate': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'advanced': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <PageHeader 
        title="Training & Courses" 
        description="Discover learning resources to help you close skill gaps and advance your career."
      />

      <Card className="mb-8 border-none shadow-sm bg-card/50">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search courses or skills..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64 flex gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="All Categories" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Frontend">Frontend</SelectItem>
                <SelectItem value="Backend">Backend</SelectItem>
                <SelectItem value="Data">Data</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="Design">Design</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : courses?.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground bg-card rounded-lg border border-dashed">
          No courses found matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map(course => (
            <Card key={course.id} className="flex flex-col h-full hover:border-primary/50 transition-colors">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <Badge variant="outline" className={`capitalize ${getDifficultyColor(course.difficulty)}`}>
                    {course.difficulty}
                  </Badge>
                  {course.isFree ? (
                    <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-none">Free</Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-muted text-muted-foreground border-none">Paid</Badge>
                  )}
                </div>
                <CardTitle className="text-lg leading-tight line-clamp-2">{course.title}</CardTitle>
                <CardDescription className="font-medium text-foreground">{course.provider}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
                <div className="flex flex-wrap gap-1">
                  {course.skills.map(skill => (
                    <span key={skill} className="text-[10px] uppercase font-medium tracking-wider bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded">
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" /> {course.duration}
                  </div>
                  {course.rating && (
                    <div className="flex items-center gap-1.5 text-yellow-600">
                      <Star className="h-4 w-4 fill-current" /> {course.rating.toFixed(1)}
                    </div>
                  )}
                </div>
                <Button size="sm" variant="ghost" className="hover:bg-primary hover:text-primary-foreground" asChild>
                  <a href={course.url || "#"} target="_blank" rel="noopener noreferrer">
                    Open <ExternalLink className="ml-2 h-3 w-3" />
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </MainLayout>
  );
}
