import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useGetMarketTrends, getGetMarketTrendsQueryKey, useGetMarketComparison, getGetMarketComparisonQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, ArrowUpRight, ShieldAlert, CheckCircle2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

export default function MarketTrends() {
  const { user } = useAuth();
  const employeeId = user?.employeeId;

  const { data: trends, isLoading: isTrendsLoading } = useGetMarketTrends({
    query: { queryKey: getGetMarketTrendsQueryKey() }
  });

  const { data: comparison, isLoading: isCompLoading } = useGetMarketComparison(employeeId || 0, {
    query: { enabled: !!employeeId, queryKey: getGetMarketComparisonQueryKey(employeeId || 0) }
  });

  if (isTrendsLoading || (employeeId && isCompLoading)) {
    return (
      <MainLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageHeader 
        title="Market Intelligence" 
        description="Understand which skills are trending in the industry and how you compare."
      />

      {employeeId && comparison && (
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex flex-col items-center justify-center p-6 bg-card rounded-full h-40 w-40 border-4 border-primary/20 shadow-sm shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/10" style={{ top: `${100 - comparison.marketFitScore}%` }} />
                <span className="text-4xl font-black text-primary relative z-10">{comparison.marketFitScore}</span>
                <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground relative z-10">Market Fit</span>
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Your Market Readiness</h3>
                  <p className="text-muted-foreground">Based on your current skill profile compared to high-demand market skills.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-card p-4 rounded-lg border border-border shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <span className="font-semibold text-sm">Your In-Demand Skills</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {comparison.employeeSkills.filter(s => s.isInDemand).map(s => (
                        <Badge key={s.skillName} variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-none">{s.skillName}</Badge>
                      ))}
                      {comparison.employeeSkills.filter(s => s.isInDemand).length === 0 && (
                        <span className="text-xs text-muted-foreground">None currently tracked.</span>
                      )}
                    </div>
                  </div>
                  <div className="bg-card p-4 rounded-lg border border-border shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <ShieldAlert className="h-4 w-4 text-orange-500" />
                      <span className="font-semibold text-sm">Missing Trending Skills</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {comparison.inDemandMissing.slice(0, 5).map(s => (
                        <Badge key={s.skillName} variant="outline" className="border-orange-500/30 text-orange-600">{s.skillName}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> Top Trending Skills
          </CardTitle>
          <CardDescription>Global market demand and growth rates</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-16 text-center">Rank</TableHead>
                <TableHead>Skill</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Demand Score</TableHead>
                <TableHead className="text-right">Growth Rate</TableHead>
                <TableHead className="text-right">Avg Salary Impact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trends?.map(trend => (
                <TableRow key={trend.skillName}>
                  <TableCell className="text-center font-bold text-muted-foreground">#{trend.rank}</TableCell>
                  <TableCell className="font-bold">{trend.skillName}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-medium text-xs">{trend.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-medium">{trend.demandScore}/100</span>
                      <Progress value={trend.demandScore} className="w-16 h-2" />
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-emerald-600 font-medium flex items-center justify-end gap-1">
                    <ArrowUpRight className="h-3 w-3" /> {trend.growthRate}%
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground">
                    +${(trend.avgSalaryImpact / 1000).toFixed(1)}k
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </MainLayout>
  );
}
