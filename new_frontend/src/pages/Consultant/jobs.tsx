import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MapPin, Clock, Building, DollarSign, Users, Calendar, Bookmark, Filter, ChevronDown, Search, Briefcase, FileText, User, Phone, Mail, MessageSquare, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import ConsultantTopNav from '@/components/ConsultantTopNav';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { consultingRequestService } from '@/services/consultingRequestService';
import { recommendationService } from '@/services/recommendationService';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { favoriteService } from '@/services/favoriteService';
import { applicationService } from '@/services/applicationService';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

// Interface for the real consulting request data structure
interface ConsultingRequest {
  id: number;
  organization_id: number;
  project_title: string;
  consulting_type: string;
  description: string;
  expertise_level: string;
  duration: string;
  budget_type: string;
  budget_min: number | null;
  budget_max: number | null;
  work_modes: string;
  location: string;
  application_deadline: string;
  contact_person: string;
  contact_email: string;
  contact_phone: string;
  communication_method: string;
  status: string;
  required_expertise: string; // JSON string
  engagement_type: string;
  start_date: string | null;
  end_date: string | null;
  currency: string;
  nda_required: boolean;
  payment_terms: string;
  additional_terms: string | null;
  team_environment: string | null;
  attachments: string | null; // JSON string
  nda_file: string | null; // JSON string
  created_at: string;
  updated_at: string;
  organization?: {
    id: number;
    name: string;
    email: string;
    profile_image: string | null;
    organizationProfile: {
      id: number;
      company_name: string;
      industry: string;
      company_size: string;
    };
  };
}

const JobCard = ({ job, isSelected, onClick, onSave, isSaved }) => {
  const requiredExpertise = job.required_expertise ? JSON.parse(job.required_expertise) : [];
  const recommendationScore = job.recommendationScore;
  const budgetDisplay = job.budget_type === 'fixed' 
    ? `${job.currency} ${job.budget_min?.toLocaleString() || 'TBD'}`
    : job.budget_type === 'hourly'
    ? `${job.currency} ${job.budget_min || 'TBD'}/hr`
    : `${job.currency} ${job.budget_min || 'TBD'} - ${job.budget_max || 'TBD'}`;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const getWorkModeColor = (mode) => {
    switch (mode.toLowerCase()) {
      case 'remote': return 'bg-green-100 text-green-800';
      case 'onsite': return 'bg-blue-100 text-blue-800';
      case 'hybrid': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getExpertiseLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case 'entry': return 'bg-gray-100 text-gray-800';
      case 'mid': return 'bg-yellow-100 text-yellow-800';
      case 'senior': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card
      className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
        isSelected 
          ? 'border-blue-500 shadow-lg ring-2 ring-blue-200 bg-blue-50/30' 
          : 'border-gray-200 hover:border-gray-300 hover:shadow-xl'
      }`}
        onClick={onClick}
    >
      <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <CardTitle className="text-lg font-bold text-gray-900 line-clamp-2">
                {job.project_title}
              </CardTitle>
              {recommendationScore && (
                <Badge variant="outline" className="ml-2 text-xs bg-blue-50 text-blue-700 border-blue-200">
                  {recommendationScore}% match
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {job.organization?.organizationProfile?.company_name?.charAt(0) || 'O'}
                </span>
              </div>
                <div>
                <p className="text-sm font-semibold text-gray-700">
                  {job.organization?.organizationProfile?.company_name || 'Organization'}
                </p>
                <p className="text-xs text-gray-500 flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {job.location}
                </p>
                </div>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="flex-shrink-0 hover:bg-blue-50"
            onClick={(e) => { 
              e.stopPropagation(); 
              onSave(job.id);
            }}
          >
            <Bookmark className={`h-5 w-5 transition-colors ${isSaved ? 'text-blue-500 fill-blue-500' : 'text-gray-400 hover:text-blue-500'}`} />
          </Button>
            </div>
        </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-3 mb-3">
          <Badge className={`text-xs font-medium px-2 py-1 ${getWorkModeColor(job.work_modes)}`}>
            {job.work_modes}
          </Badge>
          <Badge className={`text-xs font-medium px-2 py-1 ${getExpertiseLevelColor(job.expertise_level)}`}>
            {job.expertise_level}
          </Badge>
          <Badge variant="outline" className="text-xs font-medium px-2 py-1">
            {job.consulting_type}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center text-sm font-semibold text-green-600">
                <DollarSign className="h-4 w-4 mr-1" />
            {budgetDisplay}
          </div>
          <Badge variant={job.status === 'open' ? 'default' : 'secondary'} className="text-xs">
            {job.status}
          </Badge>
        </div>

        {requiredExpertise.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {requiredExpertise.slice(0, 2).map((skill, index) => (
              <Badge key={index} variant="outline" className="text-xs bg-gray-50">
                {skill}
              </Badge>
            ))}
            {requiredExpertise.length > 2 && (
              <Badge variant="outline" className="text-xs bg-gray-50">
                +{requiredExpertise.length - 2} more
              </Badge>
            )}
            </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatDate(job.created_at)}
          </span>
          <span className="flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            {new Date(job.application_deadline).toLocaleDateString()}
          </span>
            </div>
        </CardContent>
    </Card>
);
};

const JobDetails = ({ job }) => {
    const navigate = useNavigate();
    
    if (!job) {
        return (
            <div className="h-full flex items-center justify-center">
                <p className="text-gray-500">Select a job to see details</p>
            </div>
        );
    }
    
  const requiredExpertise = job.required_expertise ? JSON.parse(job.required_expertise) : [];
  const attachments = job.attachments ? JSON.parse(job.attachments) : [];
  const budgetDisplay = job.budget_type === 'fixed' 
    ? `${job.currency} ${job.budget_min?.toLocaleString() || 'TBD'}`
    : job.budget_type === 'hourly'
    ? `${job.currency} ${job.budget_min || 'TBD'}/hr`
    : `${job.currency} ${job.budget_min || 'TBD'} - ${job.budget_max || 'TBD'}`;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
        });
    };

  const [isApplyOpen, setIsApplyOpen] = React.useState(false);
  const [applicationData, setApplicationData] = React.useState({
    proposal_text: '',
    proposed_rate: '',
    estimated_duration: ''
  });
  const [applicationStatus, setApplicationStatus] = React.useState({
    hasApplied: false,
    application: null,
    loading: true
  });

  // Fetch application status when job changes
  React.useEffect(() => {
    const checkApplicationStatus = async () => {
      if (!job?.id) return;
      
      try {
        setApplicationStatus(prev => ({ ...prev, loading: true }));
        const status = await applicationService.checkApplicationStatus(job.id);
        setApplicationStatus({
          hasApplied: status.hasApplied,
          application: status.application,
          loading: false
        });
      } catch (error) {
        console.error('Failed to check application status:', error);
        setApplicationStatus({
          hasApplied: false,
          application: null,
          loading: false
        });
      }
    };

    checkApplicationStatus();
  }, [job?.id]);

  const handleApplySubmit = async () => {
    try {
      if (!applicationData.proposal_text || !applicationData.proposed_rate || !applicationData.estimated_duration) {
        toast.error('All fields are required for application');
        return;
      }

      await applicationService.applyToRequest(job.id, {
        proposal_text: applicationData.proposal_text,
        proposed_rate: parseFloat(applicationData.proposed_rate.toString()),
        estimated_duration: applicationData.estimated_duration
      });
      
      // Update application status after successful submission
      setApplicationStatus({
        hasApplied: true,
        application: null,
        loading: false
      });
      
      setIsApplyOpen(false);
      toast.success('Application submitted successfully!');
      
      // Clear form data
      setApplicationData({
        proposal_text: '',
        proposed_rate: '',
        estimated_duration: ''
      });
    } catch (error) {
      toast.error(error?.message || 'Failed to submit application');
    }
  };

  const handleApply = async () => {
    setIsApplyOpen(true);
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-lg">
      {/* Fixed Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-200">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{job.project_title}</h1>
            <p className="text-md text-gray-700 font-semibold mb-1">
              {job.organization?.organizationProfile?.company_name || 'Organization'}
            </p>
            <p className="text-sm text-gray-500 flex items-center">
              <MapPin className="h-4 w-4 mr-2" />
              {job.location}
            </p>
          </div>
          {!applicationStatus.loading && (
            <Button 
              className={`px-6 py-2 rounded-lg font-semibold flex-shrink-0 ml-4 ${applicationStatus.hasApplied ? 'bg-gray-300 cursor-default' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
              onClick={!applicationStatus.hasApplied ? handleApply : undefined}
              disabled={applicationStatus.hasApplied}
            >
              {applicationStatus.hasApplied ? 'Applied' : 'Apply Now'}
            </Button>
          )}
        </div>
      </div>
      
{/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
        <div className="p-6 space-y-6">
          <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Apply for {job.project_title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Textarea
                  placeholder="Proposal Text"
                  value={applicationData.proposal_text}
                  onChange={(e) => setApplicationData({ ...applicationData, proposal_text: e.target.value })}
                  rows={5}
                />
                <Input
                  type="number"
                  placeholder="Proposed Rate"
                  value={applicationData.proposed_rate}
                  onChange={(e) => setApplicationData({ ...applicationData, proposed_rate: e.target.value })}
                />
                <Input
                  placeholder="Estimated Duration"
                  value={applicationData.estimated_duration}
                  onChange={(e) => setApplicationData({ ...applicationData, estimated_duration: e.target.value })}
                />
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsApplyOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleApplySubmit}>Submit Application</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Project Overview */}
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">Project Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Consulting Type:</span>
                <p className="font-medium">{job.consulting_type}</p>
              </div>
              <div>
                <span className="text-gray-500">Expertise Level:</span>
                <p className="font-medium">{job.expertise_level}</p>
              </div>
              <div>
                <span className="text-gray-500">Duration:</span>
                <p className="font-medium">{job.duration}</p>
              </div>
              <div>
                <span className="text-gray-500">Engagement Type:</span>
                <p className="font-medium">{job.engagement_type}</p>
              </div>
              <div>
                <span className="text-gray-500">Budget:</span>
                <p className="font-medium">{budgetDisplay}</p>
              </div>
              <div>
                <span className="text-gray-500">Work Mode:</span>
                <p className="font-medium">{job.work_modes}</p>
                    </div>
              <div>
                <span className="text-gray-500">Start Date:</span>
                <p className="font-medium">{job.start_date ? formatDate(job.start_date) : 'TBD'}</p>
                          </div>
                          <div>
                <span className="text-gray-500">End Date:</span>
                <p className="font-medium">{job.end_date ? formatDate(job.end_date) : 'TBD'}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">Project Description</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 whitespace-pre-line leading-relaxed">{job.description}</p>
            </div>
          </div>

          {/* Required Expertise */}
          {requiredExpertise.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Required Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {requiredExpertise.map((skill, index) => (
                  <Badge key={index} variant="default" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Additional Terms */}
          {job.additional_terms && (
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Additional Terms</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">{job.additional_terms}</p>
              </div>
            </div>
          )}

          {/* Payment Terms */}
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">Payment & Terms</h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Terms:</span>
                <span className="font-medium">{job.payment_terms}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">NDA Required:</span>
                <span className="font-medium">{job.nda_required ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Application Deadline:</span>
                <span className="font-medium">{formatDate(job.application_deadline)}</span>
              </div>
            </div>
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-3">Attachments</h3>
              <div className="space-y-2">
                {attachments.map((file, index) => (
                  <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <FileText className="h-5 w-5 mr-3 text-gray-500" />
                    <span className="text-sm font-medium">{file.originalName}</span>
                    <span className="text-xs text-gray-500 ml-auto">
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div>
            <h3 className="font-semibold text-lg text-gray-900 mb-3">Contact Information</h3>
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Contact Person</p>
                    <p className="text-sm text-gray-600 truncate">{job.contact_person}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Mail className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-sm text-gray-600 truncate">{job.contact_email}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <Phone className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Phone</p>
                    <p className="text-sm text-gray-600">{job.contact_phone}</p>
                          </div>
                        </div>
                
                <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Preferred Communication</p>
                    <p className="text-sm text-gray-600 capitalize">{job.communication_method}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom spacing */}
          <div className="h-4"></div>
        </div>
      </div>
    </div>
    );
};

export default function Jobs() {
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('recommended');
    const [currentPage, setCurrentPage] = useState(1);
const [savedJobs, setSavedJobs] = useState([]);
  const [filters, setFilters] = useState({
    consultingType: 'all',
    expertiseLevel: 'all',
    budgetMin: '',
    budgetMax: '',
    workModes: 'all',
    search: ''
  });

  const JOBS_PER_PAGE = 10;

  // Fetch jobs using React Query
  const { data: jobsData, isLoading, error } = useQuery({
    queryKey: ['publicRequests', filters, currentPage, activeTab],
    queryFn: async () => {
      if (activeTab === 'recommended') {
        return recommendationService.getRecommendedJobs(currentPage, JOBS_PER_PAGE);
      } else {
        return consultingRequestService.getPublicRequests({
          consultingType: filters.consultingType && filters.consultingType !== 'all' ? filters.consultingType : undefined,
          expertiseLevel: filters.expertiseLevel && filters.expertiseLevel !== 'all' ? filters.expertiseLevel : undefined,
          budgetMin: filters.budgetMin ? parseInt(filters.budgetMin) : undefined,
          budgetMax: filters.budgetMax ? parseInt(filters.budgetMax) : undefined,
          workModes: filters.workModes && filters.workModes !== 'all' ? filters.workModes : undefined,
          page: currentPage,
          limit: JOBS_PER_PAGE
        });
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

const jobs = activeTab === 'recommended' 
  ? (jobsData?.data?.jobs || [])
  : (jobsData?.data?.requests || []);
const pagination = jobsData?.data?.pagination || {};

  useEffect(() => {
    const fetchFavoriteJobs = async () => {
      try {
        const favoriteJobIds = await favoriteService.getFavoriteJobIds();
        setSavedJobs(favoriteJobIds);
      } catch (error) {
        console.error('Failed to fetch saved jobs:', error);
      }
    };

    fetchFavoriteJobs();
  }, []);

  // Auto-select first job when jobs data loads
  useEffect(() => {
    if (jobs.length > 0 && !selectedJob && !isDetailsOpen) {
      setSelectedJob(jobs[0]);
      setIsDetailsOpen(true);
    }
  }, [jobs, selectedJob, isDetailsOpen]);

  const handleSave = async (jobId) => {
    try {
      if (savedJobs.includes(jobId)) {
        await favoriteService.removeFromFavorites(jobId);
        setSavedJobs(savedJobs.filter(id => id !== jobId));
        toast.info('Job removed from favorites!');
        // Record interaction for recommendations
        await recommendationService.recordJobSave(jobId);
      } else {
        await favoriteService.addToFavorites(jobId);
        setSavedJobs([...savedJobs, jobId]);
        toast.success('Job saved to favorites!');
        // Record interaction for recommendations
        await recommendationService.recordJobSave(jobId);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update favorites');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearch = (value) => {
    setFilters(prev => ({ ...prev, search: value }));
        setCurrentPage(1);
  };

  const handleJobSelect = async (job) => {
    // Record job view for recommendations
    try {
      await recommendationService.recordJobView(job.id);
    } catch (error) {
      console.error('Failed to record job view:', error);
    }

    if (selectedJob?.id === job.id && isDetailsOpen) {
      // If clicking the same job and details are open, close them
      setIsDetailsOpen(false);
      setSelectedJob(null);
    } else {
      // If clicking a different job or details are closed, open them
      setSelectedJob(job);
      setIsDetailsOpen(true);
    }
  };

  if (error) {
    return (
      <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
        <ConsultantTopNav />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500 mb-4">Failed to load jobs</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

    return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
            <ConsultantTopNav />
      <header className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="container mx-auto py-3 px-4">
                      <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Section */}
            <div className="relative flex-grow max-w-2xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  placeholder="Search jobs, keywords, or companies..." 
                  className="pl-12 pr-4 h-10 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
                        </div>
            
            {/* Filters Section */}
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={filters.consultingType} onValueChange={(value) => handleFilterChange('consultingType', value)}>
                <SelectTrigger className="h-10 min-w-[160px] border-gray-300">
                  <SelectValue placeholder="Consulting Type" />
                </SelectTrigger>
                                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Job Development">Job Development</SelectItem>
                  <SelectItem value="Vocational Assessment">Vocational Assessment</SelectItem>
                  <SelectItem value="Career Planning">Career Planning</SelectItem>
                  <SelectItem value="Disability Management">Disability Management</SelectItem>
                  <SelectItem value="Insurance Claims">Insurance Claims</SelectItem>
                                </SelectContent>
                            </Select>
              
              <Select value={filters.expertiseLevel} onValueChange={(value) => handleFilterChange('expertiseLevel', value)}>
                <SelectTrigger className="h-10 min-w-[140px] border-gray-300">
                  <SelectValue placeholder="Expertise Level" />
                </SelectTrigger>
                                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="entry">Entry Level</SelectItem>
                  <SelectItem value="mid">Mid Level</SelectItem>
                  <SelectItem value="senior">Senior Level</SelectItem>
                  <SelectItem value="expert">Expert Level</SelectItem>
                                </SelectContent>
                            </Select>
              
              <Select value={filters.workModes} onValueChange={(value) => handleFilterChange('workModes', value)}>
                <SelectTrigger className="h-10 min-w-[120px] border-gray-300">
                  <SelectValue placeholder="Work Mode" />
                </SelectTrigger>
                                <SelectContent>
                  <SelectItem value="all">All Modes</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                                </SelectContent>
                            </Select>
              
              <Button variant="outline" className="h-10 px-4 border-gray-300 hover:bg-gray-50">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
                        </div>
                    </div>
          
          {/* Active Filters Display */}
          {(filters.consultingType !== 'all' || filters.expertiseLevel !== 'all' || filters.workModes !== 'all' || filters.search) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {filters.search && (
                <Badge variant="secondary" className="px-3 py-1">
                  Search: "{filters.search}"
                  <button 
                    onClick={() => handleSearch('')}
                    className="ml-2 hover:text-red-500"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.consultingType !== 'all' && (
                <Badge variant="secondary" className="px-3 py-1">
                  Type: {filters.consultingType}
                  <button 
                    onClick={() => handleFilterChange('consultingType', 'all')}
                    className="ml-2 hover:text-red-500"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.expertiseLevel !== 'all' && (
                <Badge variant="secondary" className="px-3 py-1">
                  Level: {filters.expertiseLevel}
                  <button 
                    onClick={() => handleFilterChange('expertiseLevel', 'all')}
                    className="ml-2 hover:text-red-500"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.workModes !== 'all' && (
                <Badge variant="secondary" className="px-3 py-1">
                  Mode: {filters.workModes}
                  <button 
                    onClick={() => handleFilterChange('workModes', 'all')}
                    className="ml-2 hover:text-red-500"
                  >
                    ×
                  </button>
                </Badge>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setFilters({
                    consultingType: 'all',
                    expertiseLevel: 'all',
                    budgetMin: '',
                    budgetMax: '',
                    workModes: 'all',
                    search: ''
                  });
                }}
                className="text-blue-600 hover:text-blue-700"
              >
                Clear All
              </Button>
            </div>
          )}
                </div>
            </header>
      <main className="container mx-auto px-4 py-4 flex-1 min-h-0 overflow-hidden">
        <div className={`grid gap-8 h-full transition-all duration-300 ${isDetailsOpen ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1'}`}>
                    {/* Left Column: Job List */}
          <div className="flex flex-col h-full">
                        <div className="flex border-b">
                            <button
                                className={`py-2 px-4 text-sm font-medium ${activeTab === 'recommended' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                                onClick={() => setActiveTab('recommended')}
                            >
                Recommended ({activeTab === 'recommended' ? (jobsData?.data?.jobs?.length || 0) : 0})
                            </button>
                            <button
                                className={`py-2 px-4 text-sm font-medium ${activeTab === 'search' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                                onClick={() => setActiveTab('search')}
                            >
                All Jobs ({activeTab === 'search' ? (pagination.totalRequests || jobs.length) : 0})
                            </button>
                            <button
                                className={`py-2 px-4 text-sm font-medium ${activeTab === 'saved' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                                onClick={() => setActiveTab('saved')}
                            >
                Saved Jobs ({savedJobs.length})
                            </button>
                        </div>

                        <ScrollArea className="flex-1 mt-4">
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                        <div className="flex-1 space-y-3">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (activeTab === 'recommended' ? jobs : activeTab === 'search' ? jobs : jobs.filter(job => savedJobs.includes(job.id))).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Briefcase className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {activeTab === 'saved' ? 'No saved jobs' : activeTab === 'recommended' ? 'No recommended jobs' : 'No jobs found'}
                  </h3>
                  <p className="text-gray-500 mb-4 max-w-md">
                    {activeTab === 'saved' 
                      ? "You haven't saved any jobs yet. Browse available opportunities and click the bookmark icon to save them for later."
                      : activeTab === 'recommended'
                      ? "We're still learning about your preferences. Try browsing all jobs and saving some that interest you to get better recommendations."
                      : filters.search || filters.consultingType !== 'all' || filters.expertiseLevel !== 'all' || filters.workModes !== 'all'
                      ? "Try adjusting your filters or search terms to find more opportunities."
                      : "There are currently no consulting opportunities available. Check back later!"
                    }
                  </p>
                  {(filters.search || filters.consultingType !== 'all' || filters.expertiseLevel !== 'all' || filters.workModes !== 'all') && (
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setFilters({
                          consultingType: 'all',
                          expertiseLevel: 'all',
                          budgetMin: '',
                          budgetMax: '',
                          workModes: 'all',
                          search: ''
                        });
                      }}
                    >
                      Clear All Filters
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4 max-h-[70vh] overflow-y-auto px-4">
                  <div className="text-sm text-gray-500 mb-2">
                    {activeTab === 'recommended'
                      ? `Showing ${jobs.length} recommended opportunities`
                      : activeTab === 'search' 
                      ? `Showing ${jobs.length} of ${pagination.totalRequests || jobs.length} opportunities`
                      : `Showing ${jobs.filter(job => savedJobs.includes(job.id)).length} saved jobs`
                    }
                  </div>
                  {(activeTab === 'recommended' ? jobs : activeTab === 'search' ? jobs : jobs.filter(job => savedJobs.includes(job.id))).map(job => (
                                <JobCard
                                    key={job.id}
                                    job={job}
                      isSelected={selectedJob?.id === job.id && isDetailsOpen}
                      onClick={() => handleJobSelect(job)}
                      onSave={handleSave}
                      isSaved={savedJobs.includes(job.id)}
                                />
                            ))}
                        </div>
              )}
                        </ScrollArea>

                        {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6 flex-shrink-0 p-4 bg-white border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className="flex items-center gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= pagination.totalPages - 2) {
                        pageNum = pagination.totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="w-10 h-10"
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  
                                    <Button
                    variant="outline" 
                                        size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)} 
                    disabled={currentPage === pagination.totalPages}
                    className="flex items-center gap-1"
                                    >
                    Next
                    <ChevronRight className="h-4 w-4" />
                                    </Button>
                </div>
                
                <div className="text-sm text-gray-500 ml-4">
                  Page {currentPage} of {pagination.totalPages}
                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Job Details */}
          {isDetailsOpen && selectedJob && (
            <div className="lg:col-span-2 h-full flex flex-col min-h-0">
                        <JobDetails job={selectedJob} />
                    </div>
          )}
          
        </div>
      </main>
        </div>
    );
} 