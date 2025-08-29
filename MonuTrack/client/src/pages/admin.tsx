import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export default function Admin() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation("/");
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: adminStats } = useQuery<{pendingReports: number; resolvedToday: number}>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: allReports } = useQuery<any[]>({
    queryKey: ["/api/admin/reports"],
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ reportId, status }: { reportId: string; status: string }) => {
      await apiRequest('PATCH', `/api/admin/reports/${reportId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Status Updated",
        description: "Report status has been updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update report status",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated || user?.role !== 'admin') {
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

  const pendingReports = allReports?.filter((report: any) => report.status === "under_review") || [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground mb-1">Admin Dashboard</h2>
        <p className="text-muted-foreground">Manage monument reports and system oversight</p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary" data-testid="text-pending-reports">
              {adminStats?.pendingReports || 0}
            </div>
            <div className="text-sm text-muted-foreground">Pending Reports</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-accent" data-testid="text-resolved-today">
              {adminStats?.resolvedToday || 0}
            </div>
            <div className="text-sm text-muted-foreground">Resolved Today</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports for Review */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Reports for Review</h3>
          </div>
          
          <div className="space-y-3">
            {pendingReports.length > 0 ? (
              pendingReports.map((report: any) => (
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
                    <div className="font-medium text-foreground truncate" data-testid={`text-monument-${report.id}`}>
                      {report.monumentName}
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-issue-${report.id}`}>
                      {report.description.length > 30 ? `${report.description.substring(0, 30)}...` : report.description}
                    </div>
                    <div className="text-xs text-muted-foreground" data-testid={`text-submitted-by-${report.id}`}>
                      Reported by {report.user?.firstName} {report.user?.lastName} • {new Date(report.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button
                      size="sm"
                      className="px-3 py-1 text-xs"
                      onClick={() => updateStatusMutation.mutate({ reportId: report.id, status: "in_progress" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-approve-${report.id}`}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="px-3 py-1 text-xs"
                      onClick={() => updateStatusMutation.mutate({ reportId: report.id, status: "completed" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-complete-${report.id}`}
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-clipboard-check text-2xl mb-2"></i>
                <p>No pending reports to review</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Admin Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          className="bg-primary text-primary-foreground p-4 h-auto flex-col gap-2 hover:opacity-90"
          data-testid="button-manage-users"
        >
          <i className="fas fa-users text-lg"></i>
          <span className="font-medium">Manage Users</span>
        </Button>
        <Button 
          className="bg-secondary text-secondary-foreground p-4 h-auto flex-col gap-2 hover:opacity-90"
          data-testid="button-generate-reports"
        >
          <i className="fas fa-chart-bar text-lg"></i>
          <span className="font-medium">Analytics</span>
        </Button>
      </div>
    </div>
  );
}
