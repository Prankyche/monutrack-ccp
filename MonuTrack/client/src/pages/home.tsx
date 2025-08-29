import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Home() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to landing if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userStats } = useQuery<{totalReports: number; completedReports: number}>({
    queryKey: ["/api/user/stats"],
    enabled: isAuthenticated,
  });

  const { data: recentReports } = useQuery<any[]>({
    queryKey: ["/api/reports/recent"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return null;
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "under_review":
        return "status-under-review";
      case "in_progress":
        return "status-in-progress";
      case "completed":
        return "status-completed";
      case "rejected":
        return "status-rejected";
      default:
        return "status-under-review";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "under_review":
        return "Under Review";
      case "in_progress":
        return "In Progress";
      case "completed":
        return "Completed";
      case "rejected":
        return "Rejected";
      default:
        return "Under Review";
    }
  };

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground mb-1" data-testid="text-welcome">
          Welcome back, {user?.firstName || 'User'}!
        </h2>
        <p className="text-muted-foreground">Let's help preserve our heritage together</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary" data-testid="text-total-reports">
              {userStats?.totalReports || 0}
            </div>
            <div className="text-sm text-muted-foreground">Total Reports</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-accent" data-testid="text-completed-reports">
              {userStats?.completedReports || 0}
            </div>
            <div className="text-sm text-muted-foreground">Resolved</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports Dashboard */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Recent Reports</h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/reports")}
              data-testid="button-view-all-reports"
            >
              View All
            </Button>
          </div>
          
          <div className="space-y-3">
            {recentReports && recentReports.length > 0 ? (
              recentReports.map((report: any) => (
                <div key={report.id} className="flex items-center gap-3 p-3 bg-background rounded-lg">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                    {report.imageUrl ? (
                      <img 
                        src={report.imageUrl} 
                        alt="Report" 
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <i className="fas fa-monument text-muted-foreground"></i>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate" data-testid={`text-monument-name-${report.id}`}>
                      {report.monumentName}
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-issue-${report.id}`}>
                      {report.description.length > 50 ? `${report.description.substring(0, 50)}...` : report.description}
                    </div>
                  </div>
                  <div className={`status-badge ${getStatusBadgeClass(report.status)}`} data-testid={`status-${report.id}`}>
                    <div className="w-2 h-2 bg-current rounded-full"></div>
                    {getStatusText(report.status)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-clipboard text-2xl mb-2"></i>
                <p>No reports yet. Start by reporting your first monument issue!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          className="bg-primary text-primary-foreground p-4 h-auto flex-col gap-2 hover:opacity-90"
          onClick={() => setLocation("/report")}
          data-testid="button-new-report"
        >
          <i className="fas fa-camera text-lg"></i>
          <span className="font-medium">New Report</span>
        </Button>
        <Button 
          className="bg-secondary text-secondary-foreground p-4 h-auto flex-col gap-2 hover:opacity-90"
          onClick={() => setLocation("/monuments")}
          data-testid="button-find-monuments"
        >
          <i className="fas fa-map-marker-alt text-lg"></i>
          <span className="font-medium">Find Monuments</span>
        </Button>
      </div>
    </div>
  );
}
