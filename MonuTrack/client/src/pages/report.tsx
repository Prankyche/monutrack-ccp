import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { insertReportSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import PhotoUpload from "@/components/report/photo-upload";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

const reportFormSchema = insertReportSchema.extend({
  urgency: z.enum(["low", "medium", "high"]),
});

export default function Report() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  // Redirect to landing if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Please log in to submit reports",
        variant: "destructive",
      });
      setTimeout(() => {
        setLocation("/");
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast, setLocation]);

  const form = useForm({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      monumentName: "",
      location: "",
      problemType: "",
      description: "",
      urgency: "medium" as const,
    },
  });

  const submitReportMutation = useMutation({
    mutationFn: async (data: z.infer<typeof reportFormSchema>) => {
      const formData = new FormData();
      formData.append('reportData', JSON.stringify(data));
      if (uploadedFile) {
        formData.append('image', uploadedFile);
      }

      const response = await fetch('/api/reports', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`${response.status}: ${error}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      
      toast({
        title: "Successfully Submitted!",
        description: "Your report has been submitted and is now under review. We'll notify you of any updates.",
      });
      
      form.reset();
      setUploadedFile(null);
      setLocation("/");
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
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: z.infer<typeof reportFormSchema>) => {
    submitReportMutation.mutate(data);
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          form.setValue("location", `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          toast({
            title: "Location Updated",
            description: "Current location has been set",
          });
        },
        () => {
          toast({
            title: "Location Error",
            description: "Unable to get current location",
            variant: "destructive",
          });
        }
      );
    }
  };

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground mb-2">Submit Report</h2>
        <p className="text-muted-foreground">Help us preserve monuments by reporting issues you notice</p>
      </div>

      {/* Photo Upload Section */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-3">Photo Evidence</label>
        <PhotoUpload 
          onFileUpload={setUploadedFile} 
          uploadedFile={uploadedFile}
        />
      </div>

      {/* Report Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="monumentName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monument Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter monument name" 
                    {...field}
                    data-testid="input-monument-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input 
                      placeholder="Enter location or use current location" 
                      {...field}
                      data-testid="input-location"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                      onClick={useCurrentLocation}
                      data-testid="button-current-location"
                    >
                      <i className="fas fa-location-arrow text-primary"></i>
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="problemType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Problem Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-problem-type">
                      <SelectValue placeholder="Select problem type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="damage">Physical Damage</SelectItem>
                    <SelectItem value="vandalism">Vandalism/Graffiti</SelectItem>
                    <SelectItem value="wear">General Wear & Tear</SelectItem>
                    <SelectItem value="lighting">Lighting Issues</SelectItem>
                    <SelectItem value="accessibility">Accessibility Problems</SelectItem>
                    <SelectItem value="safety">Safety Concerns</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Problem Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the issue you noticed..."
                    className="resize-none"
                    rows={4}
                    {...field}
                    data-testid="textarea-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="urgency"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Urgency Level</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="grid grid-cols-3 gap-2"
                  >
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center justify-center p-3 border border-input rounded-lg cursor-pointer hover:bg-muted w-full">
                        <RadioGroupItem value="low" className="sr-only" data-testid="radio-urgency-low" />
                        <div className="text-center">
                          <div className="text-sm font-medium text-foreground">Low</div>
                          <div className="text-xs text-muted-foreground">Minor issue</div>
                        </div>
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center justify-center p-3 border border-input rounded-lg cursor-pointer hover:bg-muted w-full">
                        <RadioGroupItem value="medium" className="sr-only" data-testid="radio-urgency-medium" />
                        <div className="text-center">
                          <div className="text-sm font-medium text-foreground">Medium</div>
                          <div className="text-xs text-muted-foreground">Needs attention</div>
                        </div>
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center justify-center p-3 border border-input rounded-lg cursor-pointer hover:bg-muted w-full">
                        <RadioGroupItem value="high" className="sr-only" data-testid="radio-urgency-high" />
                        <div className="text-center">
                          <div className="text-sm font-medium text-foreground">High</div>
                          <div className="text-xs text-muted-foreground">Urgent repair</div>
                        </div>
                      </label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground hover:opacity-90 flex items-center justify-center gap-2"
            disabled={submitReportMutation.isPending}
            data-testid="button-submit-report"
          >
            {submitReportMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Submitting...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane"></i>
                Submit Report
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
