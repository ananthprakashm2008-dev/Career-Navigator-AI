import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/hooks/use-auth";

// Pages
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import Recommendations from "@/pages/recommendations";
import SkillGap from "@/pages/skill-gap";
import Courses from "@/pages/courses";
import Jobs from "@/pages/jobs";
import Analytics from "@/pages/analytics";
import MarketTrends from "@/pages/market-trends";
import Employees from "@/pages/employees";
import EmployeeDetail from "@/pages/employee-detail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/" component={Dashboard} />
      <Route path="/profile" component={Profile} />
      <Route path="/recommendations" component={Recommendations} />
      <Route path="/skill-gap" component={SkillGap} />
      <Route path="/courses" component={Courses} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/market-trends" component={MarketTrends} />
      <Route path="/employees" component={Employees} />
      <Route path="/employees/:id" component={EmployeeDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
