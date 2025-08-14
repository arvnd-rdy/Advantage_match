import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, Trash2, Paperclip, Download } from 'lucide-react';
import { onboardingService } from '@/services/onboarding';
import { uploadGeneralFiles, UploadedFile } from '@/services/uploadService';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

interface SavedAttachment {
  name?: string;
  originalName?: string;
  filename?: string;
  url?: string;
  size: number;
  type?: string;
  mimetype?: string;
}

const Step4aJobDescription = () => {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [savedAttachments, setSavedAttachments] = useState<SavedAttachment[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [banner, setBanner] = useState('');
  const [bannerType, setBannerType] = useState<'error' | 'success' | 'info'>('error');
  const [submitting, setSubmitting] = useState(false);
  const [footerError, setFooterError] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadExistingData = async () => {
      try {
        console.log('Loading Step 4a data...');
        const data = await onboardingService.getStepData('4a');
        console.log('Step 4a data received:', data);
        
        if (data) {
          if (data.jobTitle) {
            setJobTitle(data.jobTitle);
          }
          if (data.description) {
            setDescription(data.description);
          }
          if (data.attachments && Array.isArray(data.attachments)) {
            setSavedAttachments(data.attachments);
          }
        }
      } catch (error) {
        console.error('Error loading step 4a data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadExistingData();
  }, []);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!jobTitle.trim() || jobTitle.length < 5 || jobTitle.length > 100) {
      newErrors.jobTitle = 'Job title must be between 5 and 100 characters.';
    }
    if (!description.trim() || description.length < 50 || description.length > 5000) {
      newErrors.description = 'Description must be between 50 and 5000 characters.';
    }
    return newErrors;
  };
  const isValid = Object.keys(validate()).length === 0;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/jpeg', 'image/png'].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      return isValidType && isValidSize;
    });
    
    if (validFiles.length !== files.length) {
      setBanner('Some files were rejected. Only PDF, DOC, DOCX, TXT, JPG, PNG files ≤10MB are allowed.');
    } else {
      setBanner('');
    }
    
    setAttachments(prev => [...prev, ...validFiles].slice(0, 5)); // Limit to 5 files
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(file => {
      const isValidType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/jpeg', 'image/png'].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      return isValidType && isValidSize;
    });
    
    if (validFiles.length !== files.length) {
      setBanner('Some files were rejected. Only PDF, DOC, DOCX, TXT, JPG, PNG files ≤10MB are allowed.');
    } else {
      setBanner('');
    }
    
    setAttachments(prev => [...prev, ...validFiles].slice(0, 5)); // Limit to 5 files
  };

  const removeFile = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const removeSavedFile = async (index: number) => {
    const newSavedAttachments = savedAttachments.filter((_, i) => i !== index);
    setSavedAttachments(newSavedAttachments);
    
    // Save updated attachments to database
    try {
      await onboardingService.saveStep('organization', '4a', {
        jobTitle,
        description,
        attachments: newSavedAttachments
      });
      console.log('File removal saved to database successfully');
    } catch (error) {
      console.error('Failed to save file removal to database:', error);
      setBanner('Failed to save changes. Please try again.');
      setBannerType('error');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

const handleUploadDocuments = async () => {
    try {
      if (attachments.length === 0) return;

      console.log('Uploading files:', attachments);
      setBanner('Uploading files...');
      setBannerType('info');
      
      const result = await uploadGeneralFiles(attachments);
      console.log('Upload result:', result);

      if (result.success && result.data) {
        const uploadedFiles = Array.isArray(result.data) ? result.data : [result.data];
        console.log('Uploaded files:', uploadedFiles);
        
        // Update local state
        const newSavedAttachments = [...savedAttachments, ...uploadedFiles];
        setSavedAttachments(newSavedAttachments);
        setAttachments([]);
        
        // Save to database immediately
        try {
          await onboardingService.saveStep('organization', '4a', {
            jobTitle,
            description,
            attachments: newSavedAttachments
          });
          console.log('File data saved to database successfully');
        } catch (saveError) {
          console.error('Failed to save file data to database:', saveError);
          setBanner('Files uploaded but failed to save to database. Please try again.');
          setBannerType('error');
          return;
        }
        
        setBanner('Files uploaded and saved successfully!');
        setBannerType('success');
        setTimeout(() => setBanner(''), 3000);
      } else {
        setBanner('Upload failed. Please try again.');
        setBannerType('error');
      }
    } catch (error) {
      console.error('Upload documents failed:', error);
      setBanner(`Failed to upload documents: ${error.message}`);
      setBannerType('error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFooterError('');
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setFooterError('Please fill all required fields correctly to continue.');
      return;
    }

    setSubmitting(true);
    setBanner('');

    try {
      await handleUploadDocuments();

      const allAttachments = [...savedAttachments];

      await onboardingService.saveStep('organization', '4a', {
        jobTitle,
        description,
        attachments: allAttachments
      });

      navigate('/onboarding/organization/step-4b');
    } catch (error) {
      console.error('Failed to save step 4a:', error);
      setBanner('There was a problem saving. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = (file: SavedAttachment) => {
    if (file.url) {
      const downloadUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${file.url}`;
      window.open(downloadUrl, '_blank');
    }
  };

  const handleSkip = () => navigate('/onboarding/organization/step-4b');
  const handleBack = () => navigate('/onboarding/organization/step-3c');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <OnboardingStepTabs 
        userType="organization" 
        currentStep={5} 
        completedSteps={[1, 2, 3, 4]}
      />
      {banner && (
        <div className={`text-center py-2 font-medium ${
          bannerType === 'success' ? 'bg-green-100 text-green-700' :
          bannerType === 'info' ? 'bg-blue-100 text-blue-700' :
          'bg-red-100 text-red-700'
        }`}>
          {banner}
        </div>
      )}

      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 5 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Describe Your Project</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          Provide a detailed description and any relevant documents to attract the best consultants.
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-3xl">

          <form id="onboarding-form" onSubmit={handleSubmit} className="space-y-10">
            
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-3">Project Details</h2>
              <div>
                <Label htmlFor="jobTitle" className="text-base font-medium text-gray-700">Project Title <span className="text-red-500">*</span></Label>
                <p className="mt-1 text-sm text-gray-500">Create a clear, descriptive title for your consulting need.</p>
                <Input id="jobTitle" type="text" placeholder="e.g., Senior Rehabilitation Consultant for Complex Cases" value={jobTitle} onChange={e => { setJobTitle(e.target.value); setErrors(prev => ({ ...prev, jobTitle: '' })); }} maxLength={100} required className="mt-2 text-base p-4"/>
                <p className="mt-2 text-sm text-gray-500 text-right">{jobTitle.length}/100</p>
                {errors.jobTitle && <p className="mt-2 text-sm text-red-600">{errors.jobTitle}</p>}
              </div>

              <div>
                <Label htmlFor="description" className="text-base font-medium text-gray-700">Detailed Description <span className="text-red-500">*</span></Label>
                <p className="mt-1 text-sm text-gray-500">Describe the project, requirements, goals, and any specific challenges.</p>
                <Textarea id="description" placeholder="Provide a detailed overview of your needs..." value={description} onChange={e => { setDescription(e.target.value); setErrors(prev => ({ ...prev, description: '' })); }} rows={10} maxLength={5000} required className="mt-2 text-base p-4"/>
                <p className="mt-2 text-sm text-gray-500 text-right">{description.length}/5000</p>
                {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description}</p>}
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-3">Supporting Documents</h2>
              <div>
                <Label htmlFor="attachments" className="text-base font-medium text-gray-700">Attachments</Label>
                <p className="mt-1 text-sm text-gray-500">Upload relevant documents like project briefs or specifications (up to 5 files, 10MB each).</p>
                <div
                  className="mt-4 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-10 text-center hover:border-blue-500 transition-colors"
                  onDrop={handleFileDrop} onDragOver={e => e.preventDefault()} onDragLeave={e => e.preventDefault()}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-4 text-gray-600">
                    <Button type="button" variant="link" className="font-medium text-blue-600" onClick={() => fileInputRef.current?.click()}>
                      Click to upload
                    </Button>
                    {' '}or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">PDF, DOC, DOCX, TXT, JPG, PNG (max 10MB each)</p>
                  <input id="file-upload" type="file" className="sr-only" multiple accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png" ref={fileInputRef} onChange={handleFileUpload} />
                </div>
              </div>

              {savedAttachments.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-medium text-gray-700">Uploaded Files:</h3>
                  {savedAttachments.map((file, index) => {
                    const fileName = file.originalName || file.name || 'Unknown file';
                    const hasDownloadUrl = file.url;
                    
                    return (
                      <div key={`saved-${index}`} className="flex items-center justify-between rounded-md border bg-green-50 p-3">
                        <div className="flex items-center gap-3 flex-1">
                          <FileText className="h-5 w-5 text-green-600" />
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-800">{fileName}</p>
                            <p className="text-xs text-gray-500">({formatFileSize(file.size)})</p>
                            {hasDownloadUrl && (
                              <p className="text-xs text-green-600 mt-1">✓ Uploaded successfully</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {hasDownloadUrl && (
                            <Button 
                              type="button" 
                              size="icon" 
                              variant="ghost" 
                              onClick={() => handleDownload(file)} 
                              className="text-blue-600 hover:text-blue-700"
                              title="Download file"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          )}
                          <Button 
                            type="button" 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => removeSavedFile(index)} 
                            className="text-gray-500 hover:text-red-600"
                            title="Remove file"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {attachments.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-medium text-gray-700">New Files:</h3>
                    <Button 
                      type="button" 
                      onClick={handleUploadDocuments}
                      disabled={submitting}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Upload Now
                    </Button>
                  </div>
                  {attachments.map((file, index) => (
                    <div key={`new-${index}`} className="flex items-center justify-between rounded-md border bg-white p-3">
                      <div className="flex items-center gap-3">
                        <Paperclip className="h-5 w-5 text-gray-500" />
                        <p className="font-medium text-sm text-gray-800">{file.name}</p>
                        <p className="text-xs text-gray-500">({formatFileSize(file.size)})</p>
                      </div>
                      <Button type="button" size="icon" variant="ghost" onClick={() => removeFile(index)} className="text-gray-500 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </form>
        </div>
      </main>

      {/* Sticky footer navigation */}
      <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center z-20 shadow">
        <Button 
          variant="outline" 
          type="button" 
          onClick={handleBack}
          className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
        >
          Back
        </Button>
        <Button 
          variant="outline" 
          type="button" 
          onClick={handleSkip} 
          disabled={submitting}
          className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
        >
          Skip for now
        </Button>
        <Button
          type="submit"
          form="onboarding-form"
          disabled={!isValid || submitting}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {submitting ? 'Saving...' : 'Save & Next'}
        </Button>
      </footer>
    </div>
  );
};

export default Step4aJobDescription; 