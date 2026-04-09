import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  UserCircle, 
  Lightbulb, 
  Target, 
  BookOpen, 
  Briefcase, 
  BarChart3, 
  TrendingUp, 
  Users, 
  LogOut,
  Compass
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const isHRAdmin = user.role === "hr" || user.role === "admin";

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "My Profile", href: "/profile", icon: UserCircle },
    { name: "Recommendations", href: "/recommendations", icon: Lightbulb },
    { name: "Skill Gaps", href: "/skill-gap", icon: Target },
    { name: "Courses", href: "/courses", icon: BookOpen },
    { name: "Internal Jobs", href: "/jobs", icon: Briefcase },
    { name: "Market Trends", href: "/market-trends", icon: TrendingUp },
  ];

  const adminNavigation = [
    { name: "Org Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Directory", href: "/employees", icon: Users },
  ];

  return (
    <div className="w-64 flex-shrink-0 border-r border-border bg-card flex flex-col h-full hidden md:flex">
      <div className="p-6 flex items-center gap-3">
        <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
          <Compass className="h-5 w-5" />
        </div>
        <span className="font-bold text-lg tracking-tight">Cerebro</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8">
        <div>
          <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Platform</p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {isHRAdmin && (
          <div>
            <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Management</p>
            <nav className="space-y-1">
              {adminNavigation.map((item) => {
                const isActive = location === item.href || location.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border bg-card/50">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold border border-primary/20">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
          </div>
        </div>
        <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={() => logout()}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
