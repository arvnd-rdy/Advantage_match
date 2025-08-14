import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { uploadProfilePhoto, uploadOrganizationLogo } from '@/services/uploadService';

const TestUpload = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadProfile = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      const result = await uploadProfilePhoto(selectedFile);
      if (result.success && result.data) {
        setUploadedUrl(`http://localhost:5000${result.data.url}`);
        toast({
          title: "Upload successful",
          description: "Profile photo uploaded successfully",
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload profile photo",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUploadLogo = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      const result = await uploadOrganizationLogo(selectedFile);
      if (result.success && result.data) {
        setUploadedUrl(`http://localhost:5000${result.data.url}`);
        toast({
          title: "Upload successful",
          description: "Organization logo uploaded successfully",
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload organization logo",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Test Photo Upload</h2>
      
      <div className="space-y-4">
        <div>
          <Input
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleFileSelect}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleUploadProfile}
            disabled={!selectedFile || uploading}
          >
            {uploading ? 'Uploading...' : 'Upload as Profile Photo'}
          </Button>
          
          <Button
            onClick={handleUploadLogo}
            disabled={!selectedFile || uploading}
            variant="outline"
          >
            {uploading ? 'Uploading...' : 'Upload as Logo'}
          </Button>
        </div>

        {uploadedUrl && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Uploaded image:</p>
            <img 
              src={uploadedUrl} 
              alt="Uploaded" 
              className="w-32 h-32 object-cover rounded border"
            />
            <p className="text-xs text-gray-500 mt-1">{uploadedUrl}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestUpload;
