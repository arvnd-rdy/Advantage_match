import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import CertificationCard from '@/components/CertificationCard';
import CertificationModal, { CertificationEntry } from '@/components/CertificationModal';
import { onboardingService } from '@/services/onboardingService';
import { uploadCertificateFile } from '@/services/uploadService';
import { toast } from 'sonner';
import OnboardingLoader from '@/components/OnboardingLoader';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

const Step6Certifications = () => {
  const navigate = useNavigate();
  const [certifications, setCertifications] = useState<CertificationEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [modalInitialData, setModalInitialData] = useState<Partial<CertificationEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load existing data on mount
  useEffect(() => {
    const loadStepData = async () => {
      try {
        console.log('Step6: Loading data for step 6...');
        const data = await onboardingService.getStepData(6);
        console.log('Step6: Raw data received from onboardingService.getStepData(6):', data);
        
        if (data && data.certifications) {
          console.log('Step6: Setting certifications:', data.certifications);
          // Ensure each certification has an id for frontend operations
          const certificationsWithIds = data.certifications.map((cert: any, index: number) => ({
            ...cert,
            id: cert.id || Date.now() + index // Generate id if missing
          }));
          setCertifications(certificationsWithIds);
        } else {
          console.log('Step6: No certifications data received');
        }
      } catch (error) {
        console.error('Step6: Error loading step data:', error);
        toast.error('Failed to load saved certifications');
      } finally {
        setIsLoading(false);
      }
    };

    loadStepData();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setModalInitialData({});
    setModalOpen(true);
  };

  const openEditModal = (idx: number) => {
    setModalMode('edit');
    setModalInitialData(certifications[idx]);
    setEditIndex(idx);
    setModalOpen(true);
  };

  const handleModalSave = async (entry: CertificationEntry, file?: File | null) => {
    let fileUrl = '';
    
    // Upload file if provided
    if (file) {
      try {
        console.log('Uploading certificate file:', file.name);
        const uploadResponse = await uploadCertificateFile(file);
        
        if (uploadResponse.success && uploadResponse.data) {
          fileUrl = uploadResponse.data.url;
          console.log('File uploaded successfully:', fileUrl);
          toast.success('Certificate file uploaded successfully!');
        } else {
          toast.error('Failed to upload certificate file');
          return; // Don't save if file upload failed
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        toast.error('Failed to upload certificate file');
        return; // Don't save if file upload failed
      }
    }
    
    // Add file URL to entry if uploaded
    const certificationWithFile = {
      ...entry,
      fileUrl: fileUrl || entry.fileUrl || '' // Keep existing fileUrl if no new file
    };
    
    if (modalMode === 'edit' && editIndex !== null) {
      setCertifications(prev => prev.map((e, i) => i === editIndex ? { ...e, ...certificationWithFile } : e));
    } else {
      setCertifications(prev => [...prev, { id: Date.now(), ...certificationWithFile }]);
    }
    setModalOpen(false);
    setEditIndex(null);
  };

  const handleDelete = (idx: number) => {
    setCertifications((prev) => prev.filter((_, i) => i !== idx));
  };

  // Navigation handlers
  const handleBack = () => navigate('/onboarding/consultant/step-5');
  const handleSkip = async () => {
    // Save empty certifications array when skipping
    setIsSaving(true);
    try {
      await onboardingService.saveStep('consultant', 6, {
        certifications: []
      });
      navigate('/onboarding/consultant/step-7');
    } catch (error) {
      console.error('Error saving step data:', error);
      toast.error('Failed to save data. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };
  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      console.log('Step6: Saving certifications data:', certifications);
      await onboardingService.saveStep('consultant', 6, {
        certifications
      });
      toast.success('Certifications saved successfully!');
      navigate('/onboarding/consultant/step-7');
    } catch (error) {
      console.error('Error saving step data:', error);
      toast.error('Failed to save certifications. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const years = Array.from({ length: 50 }, (_, i) => `${new Date().getFullYear() - i}`);

  if (isLoading) {
    return <OnboardingLoader />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Step Navigation Tabs */}
      <OnboardingStepTabs 
        userType="consultant" 
        currentStep={6} 
        completedSteps={[1, 2, 3, 4, 5]}
      />
      
      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 6 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Add your professional certifications</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          List any certifications you have. These help build trust with clients and show your expertise.
        </p>
      </header>
      {/* Main content */}
      <form onSubmit={handleNext} className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
          {/* Certification list */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <Label className="text-lg font-semibold">Certifications</Label>
              <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogTrigger asChild>
                  <Button type="button" variant="secondary" onClick={openAddModal}>Add Certification</Button>
                </DialogTrigger>
                <CertificationModal
                  open={modalOpen}
                  onOpenChange={setModalOpen}
                  initialData={modalInitialData}
                  onSave={handleModalSave}
                  mode={modalMode}
                  existingCerts={certifications.map(c => ({ name: c.name, body: c.body }))}
                  editIndex={editIndex}
                />
              </Dialog>
            </div>
            {/* Render certification cards */}
            {certifications.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-gray-400 text-center">Add any certificates you hold to boost your credibility.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {certifications.map((cert, idx) => (
                  <CertificationCard
                    key={cert.id}
                    name={cert.name}
                    body={cert.body}
                    issueMonth={cert.issueMonth}
                    issueYear={cert.issueYear}
                    expirationMonth={cert.expirationMonth}
                    expirationYear={cert.expirationYear}
                    credentialId={cert.credentialId}
                    url={cert.url}
                    description={cert.description}
                    fileUrl={cert.fileUrl}
                    onEdit={() => openEditModal(idx)}
                    onDelete={() => handleDelete(idx)}
                  />
                ))}
              </div>
            )}
          </div>
          {/* Right-side tip card */}
          <div className="hidden md:block w-full max-w-xs">
            <div className="bg-gray-50 border rounded-lg p-6 shadow-sm">
              <div className="font-semibold text-sm mb-2">Pro Tip</div>
              <div className="text-gray-700 text-sm">
                Certifications help build trust and show your expertise. Add any relevant certifications to stand out!
              </div>
            </div>
          </div>
        </div>
      </form>
      {/* Sticky footer navigation */}
      <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center z-20 shadow">
        <Button 
          type="button" 
          onClick={handleBack}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          disabled={isSaving}
        >
          Back
        </Button>
        
        {/* Center: Skip button */}
        <Button 
          type="button" 
          onClick={handleSkip}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Skip for now'}
        </Button>
        
        {/* Right: Save & Next button */}
        <Button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={handleNext}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save & Next'}
        </Button>
      </footer>
    </div>
  );
};

export default Step6Certifications; 