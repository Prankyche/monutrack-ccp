import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Monument } from "@shared/schema";

interface MonumentCardProps {
  monument: Monument;
}

export default function MonumentCard({ monument }: MonumentCardProps) {
  const handleViewDetails = () => {
    // TODO: Implement monument details view
    console.log("View details for:", monument.name);
  };

  return (
    <Card className="overflow-hidden">
      {monument.imageUrl && (
        <img 
          src={monument.imageUrl} 
          alt={monument.name}
          className="w-full h-48 object-cover"
          data-testid={`img-monument-${monument.id}`}
        />
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-foreground" data-testid={`text-monument-name-${monument.id}`}>
            {monument.name}
          </h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <i className="fas fa-map-marker-alt"></i>
            <span data-testid={`text-monument-distance-${monument.id}`}>
              {/* Default distance - in real app this would be calculated */}
              1.5 km
            </span>
          </div>
        </div>
        
        {monument.description && (
          <p className="text-sm text-muted-foreground mb-3" data-testid={`text-monument-description-${monument.id}`}>
            {monument.description.length > 120 
              ? `${monument.description.substring(0, 120)}...`
              : monument.description
            }
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {monument.yearBuilt && (
              <span data-testid={`text-monument-year-${monument.id}`}>
                <i className="fas fa-calendar-alt mr-1"></i>
                Built {monument.yearBuilt}
              </span>
            )}
            {monument.rating && (
              <span data-testid={`text-monument-rating-${monument.id}`}>
                <i className="fas fa-star mr-1"></i>
                {monument.rating}/5
              </span>
            )}
          </div>
          <Button 
            variant="ghost"
            size="sm"
            onClick={handleViewDetails}
            className="text-primary font-medium text-sm hover:underline p-0 h-auto"
            data-testid={`button-view-details-${monument.id}`}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
