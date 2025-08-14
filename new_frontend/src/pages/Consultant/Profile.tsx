
import React, { useState, useEffect } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardHeader from '@/components/DashboardHeader';
import CertificationCard from '@/components/CertificationCard';
import { Pencil, Plus, Mail, MapPin, Phone, User, Briefcase, ArrowLeft, ArrowRight, Loader2, Globe, Github, Linkedin, Star, Clock, DollarSign, Building, Languages, Calendar, Plane, CreditCard, CheckCircle, ChevronLeft } from 'lucide-react';
import EducationModal, { EducationEntry } from '@/components/EducationModal';
import WorkExperienceModal, { WorkExperienceEntry } from '@/components/WorkExperienceModal';
import CertificationModal, { CertificationEntry } from '@/components/CertificationModal';
import LicenseModal, { LicenseEntry } from '@/components/LicenseModal';
import PortfolioModal, { PortfolioEntry } from '@/components/PortfolioModal';
import ConsultantTopNav from '@/components/ConsultantTopNav';
import ConsultantLayout from '@/components/ConsultantLayout';
import OrganizationNavBar from '@/components/OrganizationNavBar';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getCurrentUserProfile, 
  getConsultantProfile, 
  updateConsultantProfile, 
  uploadAvatar, 
  removeAvatar,
  UserProfile,
  ConsultantProfileData,
  Portfolio
} from '@/services/profileService';
import { toast } from '@/hooks/use-toast';
import { getConsultantById } from '@/services/consultantSearchService';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';


const ConsultantProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isOrganizationView = location.pathname.startsWith('/organization/consultant/');
  const { user } = useAuth();
  
  // State for actual profile data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [consultantProfile, setConsultantProfile] = useState<ConsultantProfileData | null>(null);
  const [portfolioData, setPortfolioData] = useState<Portfolio[]>([]);
  
  // ALL HOOKS MUST BE AT THE TOP - Education modal state
  const [educationModalOpen, setEducationModalOpen] = useState(false);
  const [educationEditIndex, setEducationEditIndex] = useState<number | null>(null);
  const [educationList, setEducationList] = useState<EducationEntry[]>([]);
  
  // Work experience modal states
  const [workExpModalOpen, setWorkExpModalOpen] = useState(false);
  const [workExpModalMode, setWorkExpModalMode] = useState<'add' | 'edit'>('add');
  const [workExpEditIndex, setWorkExpEditIndex] = useState<number | null>(null);
  const [workExpModalInitial, setWorkExpModalInitial] = useState<Partial<WorkExperienceEntry>>({});
  const [experienceList, setExperienceList] = useState<WorkExperienceEntry[]>([]);
  const [expandedExperience, setExpandedExperience] = React.useState<{ [id: number]: boolean }>({});
  
  // License states
  const [licenseList, setLicenseList] = useState<LicenseEntry[]>([]);
  
  // Certification states
  const [certList, setCertList] = useState<CertificationEntry[]>([]);
  
  // Additional modal states that are used later
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [licenseModalMode, setLicenseModalMode] = useState<'add' | 'edit'>('add');
  const [licenseEditIndex, setLicenseEditIndex] = useState<number | null>(null);
  const [licenseModalInitial, setLicenseModalInitial] = useState<Partial<LicenseEntry>>({});
  
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certModalMode, setCertModalMode] = useState<'add' | 'edit'>('add');
  const [certEditIndex, setCertEditIndex] = useState<number | null>(null);
  const [certModalInitial, setCertModalInitial] = useState<Partial<CertificationEntry>>({});
  
  // Portfolio state and modal logic
  const [portfolioList, setPortfolioList] = useState<PortfolioEntry[]>([]);
  const [portfolioIdx, setPortfolioIdx] = useState(0);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [portfolioModalMode, setPortfolioModalMode] = useState<'add' | 'edit'>('add');
  const [portfolioEditIndex, setPortfolioEditIndex] = useState<number | null>(null);
  const [portfolioModalInitial, setPortfolioModalInitial] = useState<Partial<PortfolioEntry>>({});
  
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  
  // About modal states
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [aboutText, setAboutText] = useState('');
  const [aboutDraft, setAboutDraft] = useState('');
  
  // Expanded description states
  const [expandedPortfolioDesc, setExpandedPortfolioDesc] = useState<{ [id: number]: boolean }>({});
  const [expandedEducationDesc, setExpandedEducationDesc] = useState<{ [id: number]: boolean }>({});
  
  // Profile photo and banner states
  const [profilePhoto, setProfilePhoto] = useState<string>('');
  const [bannerImage, setBannerImage] = useState<string>('');
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  
  // Contact info dropdown state
  const [contactInfoOpen, setContactInfoOpen] = useState(false);
  
  // Request engagement modal state
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  
  // Get user's full name from actual data with conditional mock fallback
  const userName = userProfile?.first_name && userProfile?.last_name 
    ? `${userProfile.first_name} ${userProfile.last_name}` 
    : userProfile?.first_name || user?.firstName || 'Unknown Consultant';
    
  // Helper function to safely parse JSON data
  const safeParseJSON = (data: unknown, fallback: unknown = []) => {
    if (!data) return fallback;
    if (typeof data === 'string') {
      try {
        return JSON.parse(data);
      } catch {
        return fallback;
      }
    }
    return Array.isArray(data) ? data : fallback;
  };

  // Helper function to check if a section has content
  const hasContent = (data: unknown): boolean => {
    if (!data) return false;
    if (Array.isArray(data)) return data.length > 0;
    if (typeof data === 'string') return data.trim().length > 0;
    if (typeof data === 'object') return Object.keys(data).length > 0;
    return Boolean(data);
  };

  // Helper function to check if work preferences have content
  const hasWorkPreferences = (preferences: unknown): boolean => {
    if (!preferences || !Array.isArray(preferences)) return false;
    return preferences.some(pref => 
      typeof pref === 'object' && pref && 
      ((pref as Record<string, unknown>).remote || (pref as Record<string, unknown>).onsite || (pref as Record<string, unknown>).hybrid || (pref as Record<string, unknown>).contract_length)
    );
  };

  // Helper function to check if travel preferences have content
  const hasTravelPreferences = (preferences: unknown): boolean => {
    if (!preferences || !Array.isArray(preferences)) return false;
    return preferences.some(pref => 
      typeof pref === 'object' && pref && 
      ((pref as Record<string, unknown>).willing_to_travel !== undefined || (pref as Record<string, unknown>).travel_percentage !== undefined)
    );
  };

  // Helper function to check if a section should be shown in organization view
  const shouldShowSection = (sectionName: string, data: unknown): boolean => {
    if (!isOrganizationView) return true; // Always show for consultant's own view
    
    switch (sectionName) {
      case 'about':
        return hasContent(data);
      case 'portfolio':
        return Array.isArray(data) && data.length > 0;
      case 'experience':
        return Array.isArray(data) && data.length > 0;
      case 'education':
        return Array.isArray(data) && data.length > 0;
      case 'licenses':
        return Array.isArray(data) && data.length > 0;
      case 'certifications':
        return Array.isArray(data) && data.length > 0;
      case 'skills':
        return Array.isArray(data) && data.length > 0;
      case 'hourlyRate':
        return Boolean(data && Number(data) > 0);
      case 'languages':
        return Array.isArray(data) && data.length > 0;
      case 'services':
        return Array.isArray(data) && data.length > 0;
      case 'expertise':
        return Array.isArray(data) && data.length > 0;
      case 'workPreferences':
        return hasWorkPreferences(data);
      case 'travelPreferences':
        return hasTravelPreferences(data);
      case 'availability':
        return hasContent(data);
      case 'company':
        return hasContent(data);
      case 'ratings':
        return Boolean(data && Number(data) > 0);
      default:
        return hasContent(data);
    }
  };
  
  // Helper function to format avatar URL
  const formatAvatarUrl = (avatar?: string) => {
    if (!avatar) return '';
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar;
    }
    if (avatar.startsWith('/uploads/')) {
      return `http://localhost:5000${avatar}`;
    }
    return `http://localhost:5000/uploads/avatars/${avatar}`;
  };
  
  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (isOrganizationView) {
          // Organization viewing consultant profile
          try {
            const id = location.pathname.split('/').slice(-1)[0];
            console.log('Organization view: Fetching consultant with ID:', id);
            
            // Let's also call the API directly to see the raw response
            const rawResponse = await fetch(`http://localhost:5000/api/consultant-profiles/${id}`, {
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              }
            });
            const rawData = await rawResponse.json();
            console.log('Organization view: Raw API response:', rawData);
            console.log('Organization view: Raw API response data field:', rawData.data);
            console.log('Organization view: Raw API response user field:', rawData.data?.user);
            console.log('Organization view: Raw API response profile field:', rawData.data?.profile);
            console.log('Organization view: Profile field keys:', Object.keys(rawData.data?.profile || {}));
            console.log('Organization view: Profile title:', rawData.data?.profile?.title);
            console.log('Organization view: Profile name:', rawData.data?.profile?.name);
            console.log('Organization view: Profile user_id:', rawData.data?.profile?.user_id);
            console.log('Organization view: Profile first_name:', rawData.data?.profile?.first_name);
            console.log('Organization view: Profile last_name:', rawData.data?.profile?.last_name);
            console.log('Organization view: Profile professional_title:', rawData.data?.profile?.professional_title);
            
            const data = await getConsultantById(id);
            console.log('Organization view: Transformed data from getConsultantById:', data);
            
            // Handle different response structures
            if (data) {
              // Transform ConsultantSearchResult to ConsultantProfileData format
              const transformedProfile: ConsultantProfileData = {
                id: parseInt(data.id) || 0,
                user_id: parseInt(data.user_id) || 0,
                first_name: data.name?.split(' ')[0] || '',
                last_name: data.name?.split(' ').slice(1).join(' ') || '',
                professional_title: data.professional_title || data.title || '',
                bio: data.bio || data.description || '',
                location: data.location || '',
                city: data.city || '',
                province: data.province || '',
                hourly_rate: data.hourly_rate || 0,
                specialization: data.specialization || '',
                experience_years: data.experience_years || 0,
                skills: data.skills || [],
                languages: data.languages || [],
                education: data.education || [],
                work_experience: data.work_experience || [],
                licenses: data.licenses || [],
                certifications: data.certifications || [],
                work_preferences: data.work_preferences || [],
                travel_preferences: data.travel_preferences || [],
                availability_status: data.availability_status || '',
                website: data.website_url || '',
                linkedin_url: data.linkedin_url || '',
                github_url: data.github_url || '',
                portfolio_url: data.portfolio_url || '',
                avatar: data.avatar || data.avatarUrl || '',
                company_name: data.company || '',
                average_rating: data.rating || 0,
                total_reviews: data.reviews_count || 0,
                services_offered: data.services_offered || [],
                expertise_areas: data.expertise || [],
                review_breakdown: {},
                available_from: undefined,
                company_size: undefined,
                industry: undefined
              };
              
              setConsultantProfile(transformedProfile);
              setUserProfile(data.user || { 
                first_name: data.name?.split(' ')[0] || '',
                last_name: data.name?.split(' ').slice(1).join(' ') || '',
                email: data.email || ''
              });
              
              // Handle portfolio data - it might not exist in ConsultantSearchResult
              if (data.portfolio) {
                setPortfolioData(data.portfolio);
                setPortfolioList(data.portfolio as PortfolioEntry[]);
              }
              
              if(data.education) setEducationList(data.education as EducationEntry[]);
              if(data.work_experience) setExperienceList(data.work_experience as WorkExperienceEntry[]);
              if(data.licenses) setLicenseList(data.licenses as LicenseEntry[]);
              if(data.certifications) setCertList(data.certifications as CertificationEntry[]);
              
              // Update profile photo if avatar exists
              if (data.avatarUrl) {
                setProfilePhoto(data.avatarUrl);
              }
            } else {
              console.log('Organization view: No data received for consultant ID:', id);
            }
          } catch (err) {
            console.error('Error fetching consultant data:', err);
            setError('Failed to load consultant data');
          }
          return;
        }
        
        // Consultant viewing their own profile
        let profileResponse;
        try {
          profileResponse = await getConsultantProfile();
        } catch (consultantError) {
          // If consultant profile fails, try general user profile
          profileResponse = await getCurrentUserProfile();
        }
        
        console.log('Profile Response from Backend:', profileResponse);
        console.log('User Data:', profileResponse.data?.user);
        console.log('Consultant Profile Data:', profileResponse.data?.profile);
        console.log('Portfolio Data:', profileResponse.data?.portfolio);
        
        if (profileResponse.success && profileResponse.data) {
          // Extract user from profile.user instead of data.user
          const profile = profileResponse.data.profile;
          setUserProfile(profile?.user || profileResponse.data.user);
          setConsultantProfile(profile);
          if (profileResponse.data.portfolio) {
            setPortfolioData(profileResponse.data.portfolio);
          }
          
          // Update lists with actual data
          if (profile?.education) {
            const parsedEducation = safeParseJSON(profile.education, []);
            if (parsedEducation.length > 0) {
              setEducationList(parsedEducation);
            }
          }
          if (profile?.work_experience) {
            const parsedExperience = safeParseJSON(profile.work_experience, []);
            if (parsedExperience.length > 0) {
              setExperienceList(parsedExperience);
            }
          }
          if (profile?.licenses) {
            const parsedLicenses = safeParseJSON(profile.licenses, []);
            if (parsedLicenses.length > 0) {
              setLicenseList(parsedLicenses);
            }
          }
          if (profile?.certifications) {
            const parsedCertifications = safeParseJSON(profile.certifications, []);
            if (parsedCertifications.length > 0) {
              setCertList(parsedCertifications);
            }
          }
        } else {
          setError('Failed to load profile data');
        }
      } catch (err) {
        console.error('Error fetching profile data:', err);
        setError('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfileData();
  }, [isOrganizationView, location.pathname]);
  
  // Update aboutText when profile bio changes
  useEffect(() => {
    if (consultantProfile?.bio) {
      setAboutText(consultantProfile.bio);
      setAboutDraft(consultantProfile.bio);
    } else {
      setAboutText('');
      setAboutDraft('');
    }
  }, [consultantProfile?.bio, loading, isOrganizationView]);
  
  // Show loading state
  if (loading) {
    const loadingContent = (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading profile...</span>
      </div>
    );
    
    if (isOrganizationView) {
      return (
        <>
          <OrganizationNavBar />
          <SidebarProvider>
            <div className="min-h-screen flex w-full">
              <DashboardSidebar />
              <div className="flex-1">
                <main className="p-6 max-w-7xl mx-auto">
                  {loadingContent}
                </main>
              </div>
            </div>
          </SidebarProvider>
        </>
      );
    }
    
    return (
      <ConsultantLayout>
        {loadingContent}
      </ConsultantLayout>
    );
  }
  
  // Show error state
  if (error) {
    const errorContent = (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
    
    if (isOrganizationView) {
      return (
        <>
          <OrganizationNavBar />
          <SidebarProvider>
            <div className="min-h-screen flex w-full">
              <DashboardSidebar />
              <div className="flex-1">
                <main className="p-6 max-w-7xl mx-auto">
                  {errorContent}
                </main>
              </div>
            </div>
          </SidebarProvider>
        </>
      );
    }
    
    return (
      <ConsultantLayout>
        {errorContent}
      </ConsultantLayout>
    );
  }
  
  // Extract actual data from the profile with fallbacks to mock data
  const actualProfileData = {
    name: userName,
    title: consultantProfile?.professional_title || '',
    location: consultantProfile?.location || `${consultantProfile?.city || ''}, ${consultantProfile?.province || ''}`.trim().replace(/^,|,$/, '') || '',
    email: consultantProfile?.email || userProfile?.email || '',
    phone: userProfile?.phone_number || '',
    bio: consultantProfile?.bio || '',
    avatar: consultantProfile?.avatar ? formatAvatarUrl(consultantProfile.avatar) : '',
    skills: safeParseJSON(consultantProfile?.skills, []),
    hourlyRate: consultantProfile?.hourly_rate || 0,
    specialization: consultantProfile?.specialization || '',
    experience_years: consultantProfile?.experience_years || 0,
    education: safeParseJSON(consultantProfile?.education, []),
    certifications: safeParseJSON(consultantProfile?.certifications, []),
    work_experience: consultantProfile?.work_experience ? safeParseJSON(consultantProfile.work_experience, []) : [],
    languages: safeParseJSON(consultantProfile?.languages, []),
    portfolio: portfolioData.length > 0 ? portfolioData : []
  };
  
  // Debug logging for profile data
  console.log('Profile rendering debug:');
  console.log('- isOrganizationView:', isOrganizationView);
  console.log('- loading:', loading);
  console.log('- error:', error);
  console.log('- userProfile:', userProfile);
  console.log('- consultantProfile:', consultantProfile);
  console.log('- portfolioData:', portfolioData);
  console.log('- actualProfileData:', actualProfileData);
  console.log('- userName:', userName);

  const handleAddEducation = () => {
    setEducationEditIndex(null);
    setEducationModalOpen(true);
  };
  const handleEditEducation = (idx: number) => {
    setEducationEditIndex(idx);
    setEducationModalOpen(true);
  };
  const handleSaveEducation = (entry: EducationEntry) => {
    if (educationEditIndex !== null) {
      setEducationList(prev => prev.map((e, i) => i === educationEditIndex ? { ...entry, id: e.id } : e));
    } else {
      setEducationList(prev => [...prev, { ...entry, id: Date.now() }]);
    }
  };


  const handleAddWorkExperience = () => {
    setWorkExpModalMode('add');
    setWorkExpModalInitial({});
    setWorkExpEditIndex(null);
    setWorkExpModalOpen(true);
  };
  const handleEditWorkExperience = (idx: number) => {
    setWorkExpModalMode('edit');
    setWorkExpModalInitial(experienceList[idx]);
    setWorkExpEditIndex(idx);
    setWorkExpModalOpen(true);
  };
  const handleSaveWorkExperience = (entry: WorkExperienceEntry) => {
    if (workExpModalMode === 'edit' && workExpEditIndex !== null) {
      setExperienceList(prev => prev.map((e, i) => i === workExpEditIndex ? { ...e, ...entry } : e));
    } else {
      setExperienceList(prev => [...prev, { id: Date.now(), ...entry }]);
    }
    setWorkExpModalOpen(false);
    setWorkExpEditIndex(null);
  };

  // License modal handlers
  const handleAddLicense = () => {
    setLicenseModalMode('add');
    setLicenseModalInitial({});
    setLicenseEditIndex(null);
    setLicenseModalOpen(true);
  };
  const handleEditLicense = (idx: number) => {
    setLicenseModalMode('edit');
    setLicenseModalInitial(licenseList[idx]);
    setLicenseEditIndex(idx);
    setLicenseModalOpen(true);
  };
  const handleSaveLicense = (entry: LicenseEntry, file?: File | null) => {
    if (licenseModalMode === 'edit' && licenseEditIndex !== null) {
      setLicenseList(prev => prev.map((e, i) => i === licenseEditIndex ? { ...e, ...entry } : e));
    } else {
      setLicenseList(prev => [...prev, { id: Date.now(), ...entry }]);
    }
    setLicenseModalOpen(false);
    setLicenseEditIndex(null);
  };

  // Certification modal handlers
  const handleAddCertification = () => {
    setCertModalMode('add');
    setCertModalInitial({});
    setCertEditIndex(null);
    setCertModalOpen(true);
  };
  const handleEditCertification = (idx: number) => {
    setCertModalMode('edit');
    setCertModalInitial(certList[idx]);
    setCertEditIndex(idx);
    setCertModalOpen(true);
  };
  const handleSaveCertification = (entry: CertificationEntry, file?: File | null) => {
    if (certModalMode === 'edit' && certEditIndex !== null) {
      setCertList(prev => prev.map((e, i) => i === certEditIndex ? { ...e, ...entry } : e));
    } else {
      setCertList(prev => [...prev, { id: Date.now(), ...entry }]);
    }
    setCertModalOpen(false);
    setCertEditIndex(null);
  };

  // Portfolio handlers

  const handleAddPortfolio = () => {
    setPortfolioModalMode('add');
    setPortfolioModalInitial({});
    setPortfolioEditIndex(null);
    setPortfolioModalOpen(true);
  };
  const handleEditPortfolio = (idx: number) => {
    setPortfolioModalMode('edit');
    setPortfolioModalInitial(portfolioList[idx]);
    setPortfolioEditIndex(idx);
    setPortfolioModalOpen(true);
  };
  const handleSavePortfolio = (entry: PortfolioEntry, file?: File | null, thumbnail?: File | null) => {
    if (portfolioModalMode === 'edit' && portfolioEditIndex !== null) {
      setPortfolioList(prev => prev.map((e, i) => i === portfolioEditIndex ? { ...e, ...entry } : e));
    } else {
      setPortfolioList(prev => [...prev, { id: Date.now(), ...entry }]);
    }
    setPortfolioModalOpen(false);
    setPortfolioEditIndex(null);
  };

  // Navigation and carousel functions
  const nextPortfolio = () => setPortfolioIdx((i) => (i + 1) % portfolioList.length);
  const prevPortfolio = () => setPortfolioIdx((i) => (i - 1 + portfolioList.length) % portfolioList.length);
  // Testimonial functions removed since testimonials section is removed
  
  // Photo change handlers
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProfilePhoto(URL.createObjectURL(e.target.files[0]));
    }
  };
  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBannerImage(URL.createObjectURL(e.target.files[0]));
    }
  };
  

  const cardsPerPage = 3;
  const maxStartIdx = Math.max(0, portfolioList.length - cardsPerPage);
  const clampedPortfolioIdx = Math.min(portfolioIdx, maxStartIdx);
  const canGoLeft = clampedPortfolioIdx > 0;
  const canGoRight = clampedPortfolioIdx < maxStartIdx;

  // Sort experienceList by endYear, endMonth, startYear, startMonth (latest first)
  const sortedExperienceList = [...experienceList].sort((a, b) => {
    const getYear = (exp: WorkExperienceEntry) => parseInt(exp.endYear || exp.startYear || '0', 10);
    const getMonth = (exp: WorkExperienceEntry) => {
      const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      return months.indexOf(exp.endMonth || exp.startMonth || '');
    };
    const aYear = getYear(a);
    const bYear = getYear(b);
    if (bYear !== aYear) return bYear - aYear;
    return getMonth(b) - getMonth(a);
  });
  // Sort educationList by endYear, startYear (latest first)
  const sortedEducationList = [...educationList].sort((a, b) => {
    const aYear = parseInt(a.endYear || a.startYear || '0', 10);
    const bYear = parseInt(b.endYear || b.startYear || '0', 10);
    return bYear - aYear;
  });
  // Sort licenseList by issueYear (latest first)
  const sortedLicenseList = [...licenseList].sort((a, b) => {
    const aYear = parseInt(a.issueYear || '0', 10);
    const bYear = parseInt(b.issueYear || '0', 10);
    return bYear - aYear;
  });
  // Sort certList by issueYear (latest first)
  const sortedCertList = [...certList].sort((a, b) => {
    const aYear = parseInt(a.issueYear || '0', 10);
    const bYear = parseInt(b.issueYear || '0', 10);
    return bYear - aYear;
  });

  // Main profile content
  const profileContent = (
    <>
      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back</span>
        </button>
      </div>
      
      {/* Banner and Profile Pic */}
      <div className="relative mb-8">
        <div className="h-40 md:h-56 bg-gradient-to-r from-blue-200 to-green-200 rounded-b-2xl overflow-hidden relative">
          {bannerImage && <img src={bannerImage} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />}
          {!isOrganizationView && (
            <label className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-2 cursor-pointer shadow hover:bg-opacity-100 transition" title="Edit Banner">
              <Pencil size={20} />
              <input type="file" accept="image/*" className="hidden" onChange={handleBannerChange} />
            </label>
          )}
        </div>
        <div className="absolute left-8 -bottom-12 flex items-end gap-4">
          <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-lg flex items-center justify-center text-5xl font-bold text-gray-500 overflow-hidden relative cursor-pointer" onClick={() => !isOrganizationView && setPhotoModalOpen(true)}>
            {profilePhoto ? <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" /> : userName[0]}
          </div>
        </div>
      </div>
      {/* Name, Title, Location, Buttons */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-16 mb-6 gap-4 px-4">
        <div>
          <div className="text-2xl font-bold flex items-center gap-2">{actualProfileData.name}</div>
          <div className="text-gray-700 font-medium mt-1">{actualProfileData.title}</div>
          <div className="text-gray-500 mt-1 flex items-center gap-2">
            <MapPin size={16} /> {actualProfileData.location}
          </div>
          {!isOrganizationView && (
            <div className="flex gap-2 mt-3">
              <div className="relative">
                <button 
                  className="px-4 py-2 border rounded-lg font-semibold hover:bg-gray-100" 
                  title="Contact Info"
                  onClick={() => setContactInfoOpen(!contactInfoOpen)}
                >
                  Contact Info
                </button>
                {contactInfoOpen && (
                  <div className="absolute top-full mt-2 left-0 bg-white border rounded-lg shadow-lg p-4 min-w-[300px] z-10">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-gray-500" />
                        <span className="text-sm">{actualProfileData.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-gray-500" />
                        <span className="text-sm">{consultantProfile?.phone || actualProfileData.phone || 'Not provided'}</span>
                      </div>
                      {consultantProfile?.website && (
                        <div className="flex items-center gap-2">
                          <Globe size={16} className="text-gray-500" />
                          <a href={consultantProfile.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                            {consultantProfile.website}
                          </a>
                        </div>
                      )}
                      {consultantProfile?.linkedin_url && (
                        <div className="flex items-center gap-2">
                          <Linkedin size={16} className="text-gray-500" />
                          <a href={consultantProfile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                            LinkedIn Profile
                          </a>
                        </div>
                      )}
                      {consultantProfile?.github_url && (
                        <div className="flex items-center gap-2">
                          <Github size={16} className="text-gray-500" />
                          <a href={consultantProfile.github_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                            GitHub Profile
                          </a>
                        </div>
                      )}
                      {consultantProfile?.portfolio_url && (
                        <div className="flex items-center gap-2">
                          <Globe size={16} className="text-gray-500" />
                          <a href={consultantProfile.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                            Portfolio Website
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button className="px-4 py-2 border rounded-lg font-semibold hover:bg-gray-100" title="Preferences">Preferences</button>
            </div>
          )}
        </div>
        {isOrganizationView && (
          <div>
            <button 
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold shadow hover:bg-blue-700 transition"
              onClick={() => setRequestModalOpen(true)}
            >
              Request Engagement
            </button>
          </div>
        )}
      </div>
      {/* About/Bio Card */}
      {shouldShowSection('about', aboutText) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">About</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit About" onClick={() => { setAboutDraft(aboutText); setAboutModalOpen(true); }}><Pencil size={16} /></button>
            )}
          </div>
          <div className="text-gray-700 whitespace-pre-line">{aboutText}</div>
          {aboutModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
              <div className="bg-white rounded-xl shadow-lg p-10 w-full max-w-2xl">
                <h2 className="text-2xl font-semibold mb-6">Edit About</h2>
                <textarea
                  className="w-full border rounded-lg p-3 mb-6 min-h-[220px] text-base"
                  value={aboutDraft}
                  onChange={e => setAboutDraft(e.target.value)}
                />
                <div className="flex justify-end gap-4">
                  <button className="px-5 py-2.5 rounded-lg border text-base" onClick={() => setAboutModalOpen(false)}>Cancel</button>
                  <button
                    className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-base font-semibold"
                    onClick={() => { setAboutText(aboutDraft); setAboutModalOpen(false); }}
                  >Save</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Portfolio Section (Slider) */}
      {shouldShowSection('portfolio', portfolioList) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-2xl">Portfolio</h3>
            {!isOrganizationView && (
              <button className="bg-blue-700 text-white rounded px-4 py-2 text-sm font-semibold hover:bg-blue-800 transition" onClick={handleAddPortfolio}>+ Add Item</button>
            )}
          </div>
          {/* Carousel logic: show 3 at a time, arrows if more */}
          <div className="relative">
            {portfolioList.length > cardsPerPage && canGoLeft && (
              <button onClick={prevPortfolio} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border rounded-full shadow p-2 hover:bg-gray-100"><ArrowLeft size={20} /></button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolioList.slice(clampedPortfolioIdx, clampedPortfolioIdx + cardsPerPage).map((item, idx) => (
                <div key={item.id || idx} className="portfolio-card bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col overflow-hidden transition hover:shadow-lg hover:-translate-y-0.5">
                  {item.thumbnailUrl && (
                    <img className="portfolio-thumb w-full aspect-[4/3] object-cover" src={item.thumbnailUrl} alt={item.title || 'Project Thumbnail'} />
                  )}
                  <div className="portfolio-content p-4 flex flex-col flex-1">
                    {item.projectType && <span className="badge inline-block bg-gray-200 text-blue-800 text-xs font-semibold rounded px-2 py-0.5 mb-2 w-fit">{item.projectType}</span>}
                    <h3 className="portfolio-title text-lg font-semibold mb-1 line-clamp-2">{item.title}</h3>
                    {(item.client || item.dateCompleted) && (
                      <div className="portfolio-meta text-gray-500 text-sm mb-2">{item.client}{item.client && item.dateCompleted ? ' · ' : ''}{item.dateCompleted}</div>
                    )}
                    {item.description && (
                      <p className="portfolio-snippet text-gray-700 text-sm mb-3">
                        {expandedPortfolioDesc[item.id] || item.description.length <= 120
                          ? item.description
                          : item.description.slice(0, 120) + '...'}
                        {item.description.length > 120 && (
                          <button
                            className="ml-2 text-blue-600 underline text-xs"
                            onClick={() => setExpandedPortfolioDesc(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                            type="button"
                          >
                            {expandedPortfolioDesc[item.id] ? 'See less' : 'See more'}
                          </button>
                        )}
                      </p>
                    )}
                    {!isOrganizationView && (
                      <button
                        className="portfolio-button border border-blue-700 text-blue-700 rounded px-3 py-1 text-sm font-medium hover:bg-blue-50 transition w-fit mt-auto"
                        onClick={() => handleEditPortfolio(portfolioIdx + idx)}
                      >
                        View Details →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {portfolioList.length > cardsPerPage && canGoRight && (
              <button onClick={nextPortfolio} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border rounded-full shadow p-2 hover:bg-gray-100"><ArrowRight size={20} /></button>
            )}
          </div>
          <PortfolioModal
            open={portfolioModalOpen}
            onOpenChange={setPortfolioModalOpen}
            initialData={portfolioModalInitial}
            onSave={handleSavePortfolio}
            mode={portfolioModalMode}
            allSkills={actualProfileData.skills || []}
          />
        </div>
      )}
      {/* Work Experience */}
      {shouldShowSection('experience', sortedExperienceList) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Experience</h3>
            {!isOrganizationView && (
              <div className="flex gap-2">
                <button className="p-1 rounded-full hover:bg-gray-100" title="Add Experience" onClick={handleAddWorkExperience}><Plus size={18} /></button>
                <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Experience" onClick={() => handleEditWorkExperience(0)}><Pencil size={16} /></button>
              </div>
            )}
          </div>
          <ul className="space-y-4">
            {sortedExperienceList.map((exp, idx) => {
              const maxLength = 200;
              const isLong = exp.description && exp.description.length > maxLength;
              const expanded = expandedExperience[exp.id] || false;
              const displayText = !expanded && isLong ? exp.description.slice(0, maxLength) + '...' : exp.description;
              return (
                <li key={exp.id} className="flex gap-4 items-start border-b pb-4 last:border-b-0 last:pb-0">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-400">
                    <Briefcase size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{exp.title}</div>
                    <div className="text-gray-600">{exp.company}</div>
                    {(exp.city || exp.country) && (
                      <div className="text-gray-500 text-sm">{[exp.city, exp.country].filter(Boolean).join(', ')}</div>
                    )}
                    <div className="text-gray-500 text-sm mb-1">{exp.startMonth} {exp.startYear} - {exp.isCurrent ? 'Present' : `${exp.endMonth} ${exp.endYear}`}</div>
                    {exp.description && (
                      <div className="text-gray-700 text-sm mt-1">
                        {displayText}
                        {isLong && (
                          <button
                            className="ml-2 text-blue-600 underline cursor-pointer text-xs"
                            onClick={() => setExpandedExperience(prev => ({ ...prev, [exp.id]: !expanded }))}
                            type="button"
                          >
                            {expanded ? 'See less' : 'See more'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <WorkExperienceModal
            open={workExpModalOpen}
            onOpenChange={setWorkExpModalOpen}
            initialData={workExpModalInitial}
            onSave={handleSaveWorkExperience}
            mode={workExpModalMode}
          />
        </div>
      )}
      {/* Education */}
      {shouldShowSection('education', sortedEducationList) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Education</h3>
            {!isOrganizationView && (
              <button
                className="p-1 rounded-full hover:bg-blue-100"
                title="Add Education"
                onClick={handleAddEducation}
              >
                <Plus size={20} className="text-blue-700" />
              </button>
            )}
          </div>
          <ul className="space-y-4">
            {sortedEducationList.map((edu, idx) => (
              <li key={edu.id} className="flex gap-4 items-start border-b pb-4 last:border-b-0 last:pb-0">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-400">
                  <User size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{edu.institution}</div>
                  <div className="text-gray-600">{edu.degree}</div>
                  {(edu.city || edu.country) && (
                    <div className="text-gray-500 text-sm">{[edu.city, edu.country].filter(Boolean).join(', ')}</div>
                  )}
                  <div className="text-gray-500 text-sm mb-1">{edu.startYear} - {edu.endYear}</div>
                  {edu.description && (
                    <div className="text-gray-700 text-sm">
                      {edu.description.length <= 120
                        ? edu.description
                        : edu.description.slice(0, 120) + '...'}
                      {edu.description.length > 120 && (
                        <button
                          className="ml-2 text-blue-600 underline text-xs"
                          onClick={() => setExpandedEducationDesc(prev => ({ ...prev, [edu.id]: !prev[edu.id] }))}
                          type="button"
                        >
                          See more
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <EducationModal
            open={educationModalOpen}
            onOpenChange={setEducationModalOpen}
            initialData={educationEditIndex !== null ? educationList[educationEditIndex] : undefined}
            onSave={handleSaveEducation}
            mode={educationEditIndex !== null ? 'edit' : 'add'}
          />
        </div>
      )}
      {/* Licenses Section */}
      {shouldShowSection('licenses', sortedLicenseList) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Licenses</h3>
            {!isOrganizationView && (
              <div className="flex gap-2">
                <button className="p-1 rounded-full hover:bg-gray-100" title="Add License" onClick={handleAddLicense}><Plus size={18} /></button>
                <button className="p-1 rounded-full hover:bg-gray-100" title="Edit License" onClick={() => handleEditLicense(0)}><Pencil size={16} /></button>
              </div>
            )}
          </div>
          <ul className="space-y-4">
            {sortedLicenseList.map(lic => (
              <li key={lic.id} className="flex gap-4 items-start border-b pb-4 last:border-b-0 last:pb-0">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-400">
                  <User size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{lic.name}</div>
                  <div className="text-gray-600">{lic.body}</div>
                  <div className="text-gray-500 text-sm mb-1">Issued {lic.issueMonth} {lic.issueYear}</div>
                  {lic.url && <a href={lic.url} className="text-blue-600 text-xs underline" target="_blank" rel="noopener noreferrer">Show credential</a>}
                </div>
              </li>
            ))}
          </ul>
          <LicenseModal
            open={licenseModalOpen}
            onOpenChange={setLicenseModalOpen}
            initialData={licenseModalInitial}
            onSave={handleSaveLicense}
            mode={licenseModalMode}
          />
        </div>
      )}

      {/* Certifications Section */}
      {shouldShowSection('certifications', sortedCertList) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Certifications</h3>
            {!isOrganizationView && (
              <div className="flex gap-2">
                <button className="p-1 rounded-full hover:bg-gray-100" title="Add Certification" onClick={handleAddCertification}><Plus size={18} /></button>
                <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Certification" onClick={() => handleEditCertification(0)}><Pencil size={16} /></button>
              </div>
            )}
          </div>
          <ul className="space-y-4">
            {sortedCertList.map(cert => (
              <li key={cert.id} className="flex gap-4 items-start border-b pb-4 last:border-b-0 last:pb-0">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-400">
                  <User size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{cert.name}</div>
                  <div className="text-gray-600">{cert.body}</div>
                  <div className="text-gray-500 text-sm mb-1">Issued {cert.issueMonth} {cert.issueYear}</div>
                  {cert.url && <a href={cert.url} className="text-blue-600 text-xs underline" target="_blank" rel="noopener noreferrer">Show credential</a>}
                  <div className="text-gray-700 text-sm mt-1">{cert.description}</div>
                </div>
              </li>
            ))}
          </ul>
          <CertificationModal
            open={certModalOpen}
            onOpenChange={setCertModalOpen}
            initialData={certModalInitial}
            onSave={handleSaveCertification}
            mode={certModalMode}
          />
        </div>
      )}

      {/* Skills Section */}
      {shouldShowSection('skills', actualProfileData.skills) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Skills</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Skills"><Pencil size={16} /></button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {actualProfileData.skills.map((skill, index) => (
              <span key={skill || index} className="bg-gray-100 rounded-full px-3 py-1 text-sm text-gray-700">{skill}</span>
            ))}
          </div>
        </div>
      )}

      {/* Hourly Rate Section */}
      {shouldShowSection('hourlyRate', consultantProfile?.hourly_rate) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Hourly Rate</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Hourly Rate"><Pencil size={16} /></button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <DollarSign size={20} className="text-gray-500" />
            <span className="text-2xl font-semibold">${consultantProfile.hourly_rate}</span>
            <span className="text-gray-500">/ hour</span>
          </div>
        </div>
      )}

      {/* Languages Section */}
      {shouldShowSection('languages', actualProfileData.languages) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Languages</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Languages"><Pencil size={16} /></button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {actualProfileData.languages.map((lang: unknown, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <Languages size={16} className="text-gray-500" />
                <span className="text-gray-700">
                  {typeof lang === 'string' ? lang : `${(lang as Record<string, unknown>).language} - ${(lang as Record<string, unknown>).proficiency}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Services Offered Section */}
      {shouldShowSection('services', safeParseJSON(consultantProfile?.services_offered, [])) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Services Offered</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Services"><Pencil size={16} /></button>
            )}
          </div>
          <div className="space-y-2">
            {safeParseJSON(consultantProfile.services_offered, []).map((service: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                <span className="text-gray-700">{service}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expertise Areas Section */}
      {shouldShowSection('expertise', safeParseJSON(consultantProfile?.expertise_areas, [])) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Areas of Expertise</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Expertise"><Pencil size={16} /></button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {safeParseJSON(consultantProfile.expertise_areas, []).map((area: string, index: number) => (
              <span key={index} className="bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm font-medium">
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Work Preferences Section */}
      {shouldShowSection('workPreferences', safeParseJSON(consultantProfile?.work_preferences, [])) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Work Preferences</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Preferences"><Pencil size={16} /></button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeParseJSON(consultantProfile.work_preferences, []).map((pref: Record<string, unknown>, index: number) => (
              <div key={index}>
                {pref.remote && (
                  <div className="flex items-center gap-2">
                    <Building size={16} className="text-gray-500" />
                    <span className="text-gray-700">Remote Work</span>
                  </div>
                )}
                {pref.onsite && (
                  <div className="flex items-center gap-2">
                    <Building size={16} className="text-gray-500" />
                    <span className="text-gray-700">On-site Work</span>
                  </div>
                )}
                {pref.hybrid && (
                  <div className="flex items-center gap-2">
                    <Building size={16} className="text-gray-500" />
                    <span className="text-gray-700">Hybrid Work</span>
                  </div>
                )}
                {pref.contract_length && (
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-gray-500" />
                    <span className="text-gray-700">Preferred Contract: {String(pref.contract_length)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Travel Preferences Section */}
      {shouldShowSection('travelPreferences', safeParseJSON(consultantProfile?.travel_preferences, [])) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Travel Preferences</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Travel"><Pencil size={16} /></button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Plane size={16} className="text-gray-500" />
            <span className="text-gray-700">
                          {safeParseJSON(consultantProfile.travel_preferences, []).map((pref: Record<string, unknown>, index: number) => (
              <span key={index}>
                {pref.willing_to_travel ? 
                  `Willing to travel ${pref.travel_percentage || 0}% of the time` : 
                  'Not available for travel'}
              </span>
            ))}
            </span>
          </div>
        </div>
      )}

      {/* Availability Status Section */}
      {shouldShowSection('availability', consultantProfile?.availability_status) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Availability</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Availability"><Pencil size={16} /></button>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-gray-500" />
              <span className="text-gray-700">Status: <span className="font-medium capitalize">{consultantProfile.availability_status}</span></span>
            </div>
            {consultantProfile.available_from && (
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-gray-500" />
                <span className="text-gray-700">Available from: {new Date(consultantProfile.available_from).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Company Info Section */}
      {shouldShowSection('company', consultantProfile?.company_name) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Company Information</h3>
            {!isOrganizationView && (
              <button className="p-1 rounded-full hover:bg-gray-100" title="Edit Company"><Pencil size={16} /></button>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Building size={16} className="text-gray-500" />
              <span className="text-gray-700 font-medium">{consultantProfile.company_name}</span>
            </div>
            {consultantProfile.company_size && (
              <div className="flex items-center gap-2">
                <User size={16} className="text-gray-500" />
                <span className="text-gray-700">Company Size: {consultantProfile.company_size}</span>
              </div>
            )}
            {consultantProfile.industry && (
              <div className="flex items-center gap-2">
                <Briefcase size={16} className="text-gray-500" />
                <span className="text-gray-700">Industry: {consultantProfile.industry}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ratings & Reviews Section */}
      {shouldShowSection('ratings', consultantProfile?.average_rating) && (
        <div className="bg-white rounded-xl shadow p-6 mb-6 md:mx-0 w-full">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">Ratings & Reviews</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={20} 
                  className={i < Math.floor(consultantProfile.average_rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                />
              ))}
            </div>
            <span className="text-lg font-semibold">{consultantProfile.average_rating?.toFixed(1) || '0.0'}</span>
            <span className="text-gray-500">({consultantProfile.total_reviews || 0} reviews)</span>
          </div>
          {consultantProfile.review_breakdown && (
            <div className="mt-4 space-y-2">
              {Object.entries(consultantProfile.review_breakdown).map(([stars, count]) => (
                <div key={stars} className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 w-12">{stars} star</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{width: `${(count as number / (consultantProfile.total_reviews || 1)) * 100}%`}}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12">{count as number}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      
      {/* Request Engagement Modal */}
      <Dialog open={requestModalOpen} onOpenChange={setRequestModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Sent</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6 text-lg">Your engagement request has been sent to {actualProfileData.name}.</div>
          <DialogClose asChild>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold w-full mt-4">Close</button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );

  // Conditionally render with appropriate layout
  if (isOrganizationView) {
    return (
      <>
        <OrganizationNavBar />
        <SidebarProvider>
          <div className="min-h-screen flex w-full">
            <DashboardSidebar />
            <div className="flex-1">
              <main className="p-6 max-w-7xl mx-auto">
                {profileContent}
              </main>
            </div>
          </div>
        </SidebarProvider>
      </>
    );
  }

  return (
    <ConsultantLayout>
      {profileContent}
    </ConsultantLayout>
  );
};

export default ConsultantProfile;
