import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function TabNavigation() {
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  const handleTabClick = (path: string, requiresAuth: boolean = false) => {
    if (requiresAuth && !isAuthenticated) {
      setLocation("/");
      return;
    }
    setLocation(path);
  };

  const isActive = (path: string) => {
    if (path === "/" && (location === "/" || location === "/admin")) {
      return true;
    }
    return location === path;
  };

  return (
    <nav className="floating-tab-bar">
      <div className="flex items-center justify-around">
        <Button
          variant="ghost"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-2 px-3 rounded-xl h-auto",
            isActive("/") 
              ? "text-primary bg-primary/10" 
              : "text-muted-foreground"
          )}
          onClick={() => handleTabClick("/", true)}
          data-testid="tab-home"
        >
          <i className="fas fa-home text-lg"></i>
          <span className="text-xs font-medium">Home</span>
        </Button>
        
        <Button
          variant="ghost"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-2 px-3 rounded-xl h-auto",
            isActive("/monuments") 
              ? "text-primary bg-primary/10" 
              : "text-muted-foreground"
          )}
          onClick={() => handleTabClick("/monuments")}
          data-testid="tab-monuments"
        >
          <i className="fas fa-monument text-lg"></i>
          <span className="text-xs font-medium">Monuments</span>
        </Button>
        
        <Button
          variant="ghost"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-2 px-3 rounded-xl h-auto",
            isActive("/report") 
              ? "text-primary bg-primary/10" 
              : "text-muted-foreground"
          )}
          onClick={() => handleTabClick("/report", true)}
          data-testid="tab-report"
        >
          <i className="fas fa-plus-circle text-lg"></i>
          <span className="text-xs font-medium">Report</span>
        </Button>

        {user?.role === 'admin' && (
          <Button
            variant="ghost"
            className={cn(
              "flex-1 flex flex-col items-center gap-1 py-2 px-3 rounded-xl h-auto",
              isActive("/admin") 
                ? "text-primary bg-primary/10" 
                : "text-muted-foreground"
            )}
            onClick={() => handleTabClick("/admin", true)}
            data-testid="tab-admin"
          >
            <i className="fas fa-cog text-lg"></i>
            <span className="text-xs font-medium">Admin</span>
          </Button>
        )}
      </div>
    </nav>
  );
}
