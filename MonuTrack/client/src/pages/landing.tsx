import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleGuestMode = () => {
    setLocation("/monuments");
  };

  return (
    <div className="p-6 pt-12">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 bg-primary rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <i className="fas fa-monument text-primary-foreground text-2xl"></i>
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Protect Our Heritage</h2>
        <p className="text-muted-foreground">Report monument issues and help preserve our cultural landmarks</p>
      </div>

      {/* Auth Actions */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="space-y-4">
            <Button 
              onClick={handleLogin}
              className="w-full bg-primary text-primary-foreground hover:opacity-90"
              data-testid="button-login"
            >
              Sign In to Get Started
            </Button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or
                </span>
              </div>
            </div>

            <Button 
              variant="outline" 
              onClick={handleGuestMode}
              className="w-full"
              data-testid="button-guest"
            >
              Browse Monuments as Guest
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mt-1">
            <i className="fas fa-camera text-primary"></i>
          </div>
          <div>
            <h3 className="font-medium text-foreground">Report Issues</h3>
            <p className="text-sm text-muted-foreground">Take photos and report problems to help preserve monuments</p>
          </div>
        </div>
        
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mt-1">
            <i className="fas fa-map-marker-alt text-primary"></i>
          </div>
          <div>
            <h3 className="font-medium text-foreground">Discover Monuments</h3>
            <p className="text-sm text-muted-foreground">Find and learn about monuments in your area</p>
          </div>
        </div>
        
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mt-1">
            <i className="fas fa-users text-primary"></i>
          </div>
          <div>
            <h3 className="font-medium text-foreground">Community Impact</h3>
            <p className="text-sm text-muted-foreground">Join a community dedicated to heritage preservation</p>
          </div>
        </div>
      </div>
    </div>
  );
}
