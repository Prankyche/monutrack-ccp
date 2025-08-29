import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PhotoUploadProps {
  onFileUpload: (file: File | null) => void;
  uploadedFile: File | null;
}

export default function PhotoUpload({ onFileUpload, uploadedFile }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileUpload = (file: File) => {
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 10MB",
          variant: "destructive",
        });
        return;
      }

      onFileUpload(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const openGallery = () => {
    fileInputRef.current?.click();
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  const changePhoto = () => {
    onFileUpload(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
  };

  return (
    <div className="upload-zone" onClick={!uploadedFile ? openGallery : undefined}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        className="hidden"
        data-testid="input-file-gallery"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        className="hidden"
        data-testid="input-file-camera"
      />
      
      {!uploadedFile ? (
        <div>
          <i className="fas fa-camera text-3xl text-muted-foreground mb-3"></i>
          <div className="font-medium text-foreground mb-1">Take or Upload Photo</div>
          <div className="text-sm text-muted-foreground mb-4">Tap to take a photo or choose from gallery</div>
          <div className="flex gap-3 justify-center">
            <Button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openCamera();
              }}
              className="px-4 py-2 text-sm font-medium flex items-center gap-2"
              data-testid="button-camera"
            >
              <i className="fas fa-camera"></i>
              Camera
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                openGallery();
              }}
              className="px-4 py-2 text-sm font-medium flex items-center gap-2"
              data-testid="button-gallery"
            >
              <i className="fas fa-images"></i>
              Gallery
            </Button>
          </div>
        </div>
      ) : (
        <div>
          {previewUrl && (
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="w-full h-48 object-cover rounded-lg mb-3"
              data-testid="img-preview"
            />
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={changePhoto}
            className="text-primary font-medium text-sm hover:underline"
            data-testid="button-change-photo"
          >
            Change Photo
          </Button>
        </div>
      )}
    </div>
  );
}
