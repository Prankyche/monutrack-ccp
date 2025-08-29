import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import MonumentCard from "@/components/monument/monument-card";

export default function Monuments() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("nearby");

  const { data: monuments, isLoading } = useQuery<any[]>({
    queryKey: ["/api/monuments"],
  });

  const filters = [
    { id: "nearby", label: "Nearby" },
    { id: "historical", label: "Historical" },
    { id: "cultural", label: "Cultural" },
    { id: "modern", label: "Modern" },
  ];

  const filteredMonuments = monuments?.filter((monument: any) =>
    monument.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="p-6">
      {/* Search and Filter */}
      <div className="mb-6">
        <div className="relative mb-4">
          <Input
            type="text"
            placeholder="Search monuments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-monuments"
          />
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <Button
              key={filter.id}
              variant={selectedFilter === filter.id ? "default" : "secondary"}
              size="sm"
              className="whitespace-nowrap"
              onClick={() => setSelectedFilter(filter.id)}
              data-testid={`button-filter-${filter.id}`}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Location Header */}
      <div className="flex items-center gap-2 mb-4">
        <i className="fas fa-map-marker-alt text-primary"></i>
        <span className="text-sm text-muted-foreground" data-testid="text-location">
          Washington, DC - 2.3 km radius
        </span>
      </div>

      {/* Monuments List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="text-muted-foreground">Loading monuments...</div>
          </div>
        ) : filteredMonuments.length > 0 ? (
          filteredMonuments.map((monument: any) => (
            <MonumentCard key={monument.id} monument={monument} />
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <i className="fas fa-monument text-2xl mb-2"></i>
            <p>No monuments found in your area</p>
          </div>
        )}
      </div>
    </div>
  );
}
