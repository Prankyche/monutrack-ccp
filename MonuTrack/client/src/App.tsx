import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Monuments from "@/pages/monuments";
import Report from "@/pages/report";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";
import AppHeader from "@/components/layout/app-header";
import TabNavigation from "@/components/layout/tab-navigation";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <i className="fas fa-monument text-primary-foreground text-xl"></i>
          </div>
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container bg-background min-h-screen">
      <AppHeader />
      <div className="pb-20">
        <Switch>
          {!isAuthenticated ? (
            <>
              <Route path="/" component={Landing} />
              <Route path="/monuments" component={Monuments} />
            </>
          ) : (
            <>
              <Route path="/" component={Home} />
              <Route path="/monuments" component={Monuments} />
              <Route path="/report" component={Report} />
              {user?.role === 'admin' && (
                <Route path="/admin" component={Admin} />
              )}
            </>
          )}
          <Route component={NotFound} />
        </Switch>
      </div>
      <TabNavigation />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
