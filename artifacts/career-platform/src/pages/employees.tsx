import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListEmployees, getListEmployeesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Building2, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function Employees() {
  const [search, setSearch] = useState("");
  
  const { data: employees, isLoading } = useListEmployees({
    search: search.length > 2 ? search : undefined
  }, {
    query: { queryKey: getListEmployeesQueryKey({ search }) }
  });

  return (
    <MainLayout>
      <PageHeader 
        title="Employee Directory" 
        description="View and manage organization talent."
      />

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, position, or department..." 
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
      ) : employees?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            No employees found matching your search.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees?.map(employee => (
            <Link key={employee.id} href={`/employees/${employee.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full group">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg border border-primary/20 shrink-0">
                    {employee.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-foreground truncate group-hover:text-primary transition-colors">{employee.name}</h3>
                    <p className="text-sm text-muted-foreground truncate mb-2">{employee.position}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="font-normal flex items-center gap-1"><Building2 className="h-3 w-3" /> {employee.department}</Badge>
                      <Badge variant="outline" className="font-normal capitalize">{employee.level}</Badge>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground/50 group-hover:text-primary transition-colors shrink-0 mt-3" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </MainLayout>
  );
}
