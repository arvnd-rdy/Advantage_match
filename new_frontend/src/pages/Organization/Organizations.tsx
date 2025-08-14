import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, Filter, Building2, TrendingUp, MapPin } from 'lucide-react';
import OrganizationCard from '@/components/OrganizationCard';
import OrganizationNavBar from '@/components/OrganizationNavBar';
import { useAuth } from '@/contexts/AuthContext';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

interface Organization {
  id: string;
  name: string;
  description: string;
  location: string;
  companySize: string;
  serviceAreas: string[];
  website?: string;
  memberSince: string;
  projectsCompleted: number;
  averageRating: number;
  totalReviews: number;
  userId: number;
}

const mockOrganizations: Organization[] = [
  {
    id: '1',
    name: 'TechCare Rehabilitation Services',
    description: 'Leading provider of vocational rehabilitation services with over 15 years of experience helping individuals return to work after injury. We specialize in comprehensive assessments and personalized rehabilitation plans.',
    location: 'Toronto, ON',
    companySize: '51-200',
    serviceAreas: ['Vocational Assessment', 'Return-to-Work', 'Case Management'],
    website: 'https://www.techcare.com',
    memberSince: 'May 2023',
    projectsCompleted: 45,
    averageRating: 4.8,
    totalReviews: 23,
    userId: 101
  },
  {
    id: '2',
    name: 'HealthFirst Solutions',
    description: 'Specialized healthcare consulting firm providing comprehensive rehabilitation and disability management services. Our team of certified professionals delivers evidence-based solutions.',
    location: 'Vancouver, BC',
    companySize: '11-50',
    serviceAreas: ['Disability Management', 'Ergonomic Assessment', 'Functional Evaluation'],
    website: 'https://www.healthfirst.ca',
    memberSince: 'March 2024',
    projectsCompleted: 28,
    averageRating: 4.9,
    totalReviews: 18,
    userId: 102
  },
  {
    id: '3',
    name: 'WorkWell Consulting Group',
    description: 'Expert consultants in workplace wellness and occupational health. We help organizations create healthy, productive work environments through comprehensive assessment and intervention strategies.',
    location: 'Calgary, AB',
    companySize: '201-500',
    serviceAreas: ['Workplace Wellness', 'Occupational Health', 'Prevention Programs'],
    website: 'https://www.workwell.ca',
    memberSince: 'January 2024',
    projectsCompleted: 67,
    averageRating: 4.7,
    totalReviews: 34,
    userId: 103
  },
  {
    id: '4',
    name: 'Rehab Partners Inc.',
    description: 'Multi-disciplinary rehabilitation team providing comprehensive services for individuals with disabilities. Our collaborative approach ensures optimal outcomes for our clients.',
    location: 'Montreal, QC',
    companySize: '51-200',
    serviceAreas: ['Multi-disciplinary Rehabilitation', 'Disability Services', 'Community Integration'],
    website: 'https://www.rehabpartners.ca',
    memberSince: 'June 2023',
    projectsCompleted: 39,
    averageRating: 4.6,
    totalReviews: 21,
    userId: 104
  },
  {
    id: '5',
    name: 'Career Connect Solutions',
    description: 'Specialized career development and vocational rehabilitation services. We help individuals navigate career transitions and achieve their professional goals.',
    location: 'Ottawa, ON',
    companySize: '11-50',
    serviceAreas: ['Career Development', 'Vocational Rehabilitation', 'Job Placement'],
    website: 'https://www.careerconnect.ca',
    memberSince: 'September 2023',
    projectsCompleted: 32,
    averageRating: 4.8,
    totalReviews: 19,
    userId: 105
  },
  {
    id: '6',
    name: 'Wellness Works Canada',
    description: 'Comprehensive wellness and rehabilitation services for individuals and organizations. Our evidence-based approach promotes sustainable health outcomes.',
    location: 'Winnipeg, MB',
    companySize: '51-200',
    serviceAreas: ['Wellness Programs', 'Rehabilitation Services', 'Health Promotion'],
    website: 'https://www.wellnessworks.ca',
    memberSince: 'April 2024',
    projectsCompleted: 41,
    averageRating: 4.7,
    totalReviews: 25,
    userId: 106
  },
  {
    id: '7',
    name: 'ProActive Health Services',
    description: 'Innovative health and rehabilitation services focused on proactive approaches to wellness and recovery. We help clients achieve optimal health outcomes.',
    location: 'Halifax, NS',
    companySize: '11-50',
    serviceAreas: ['Proactive Health', 'Rehabilitation', 'Wellness Coaching'],
    website: 'https://www.proactivehealth.ca',
    memberSince: 'February 2024',
    projectsCompleted: 26,
    averageRating: 4.9,
    totalReviews: 16,
    userId: 107
  },
  {
    id: '8',
    name: 'Elite Rehabilitation Group',
    description: 'Premium rehabilitation and consulting services for high-performance individuals and organizations. We deliver exceptional results through personalized care.',
    location: 'Edmonton, AB',
    companySize: '51-200',
    serviceAreas: ['Premium Rehabilitation', 'High-Performance Consulting', 'Elite Services'],
    website: 'https://www.eliterehab.ca',
    memberSince: 'July 2023',
    projectsCompleted: 38,
    averageRating: 4.8,
    totalReviews: 22,
    userId: 108
  }
];

const Organizations = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [savedOrganizations, setSavedOrganizations] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  // Primary filters
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedServiceAreas, setSelectedServiceAreas] = useState<string[]>([]);
  const [selectedCompanySize, setSelectedCompanySize] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [selectedProjects, setSelectedProjects] = useState('all');
  
  // Advanced filters
  const [selectedMemberSince, setSelectedMemberSince] = useState('all');
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

  const filteredOrganizations = mockOrganizations.filter(org => {
    // Tab filter
    if (activeTab === 'saved' && !savedOrganizations.includes(org.id)) {
      return false;
    }
    
    // Search filter
    if (searchTerm && !org.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !org.description.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !org.serviceAreas.some(area => area.toLowerCase().includes(searchTerm.toLowerCase()))) {
      return false;
    }
    
    // Location filter
    if (selectedLocation && selectedLocation !== 'all' && !org.location.toLowerCase().includes(selectedLocation.toLowerCase())) {
      return false;
    }
    
    // Service areas filter
    if (selectedServiceAreas.length > 0 && !selectedServiceAreas.some(area => 
        org.serviceAreas.some(serviceArea => serviceArea.toLowerCase().includes(area.toLowerCase())))) {
      return false;
    }
    
    // Company size filter
    if (selectedCompanySize && selectedCompanySize !== 'all' && org.companySize !== selectedCompanySize) {
      return false;
    }
    
    // Rating filter
    if (selectedRating && selectedRating !== 'all') {
      const rating = org.averageRating;
      switch (selectedRating) {
        case '4.5+':
          if (rating < 4.5) return false;
          break;
        case '4.0+':
          if (rating < 4.0) return false;
          break;
        case '3.5+':
          if (rating < 3.5) return false;
          break;
      }
    }
    
    // Projects completed filter
    if (selectedProjects && selectedProjects !== 'all') {
      const projects = org.projectsCompleted;
      switch (selectedProjects) {
        case '50+':
          if (projects < 50) return false;
          break;
        case '25+':
          if (projects < 25) return false;
          break;
        case '10+':
          if (projects < 10) return false;
          break;
      }
    }
    
    return true;
  });

  const ITEMS_PER_PAGE = 12;
  const totalPages = Math.ceil(filteredOrganizations.length / ITEMS_PER_PAGE);

  const paginatedOrganizations = filteredOrganizations.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const toggleSaved = (organizationId: string) => {
    setSavedOrganizations(prev => 
      prev.includes(organizationId) 
        ? prev.filter(id => id !== organizationId)
        : [...prev, organizationId]
    );
  };

  const clearAllFilters = () => {
    setSelectedLocation('all');
    setSelectedServiceAreas([]);
    setSelectedCompanySize('all');
    setSelectedRating('all');
    setSelectedProjects('all');
    setSelectedMemberSince('all');
    setSelectedRegions([]);
  };

  const handleConnectionChange = function(organizationId: string, status: string) {
    // Handle connection status change
    console.log(`Organization ${organizationId} connection status: ${status}`);
    // Optionally trigger re-fetch of data or update UI based on connection state
  };

  return (
    <>
      <OrganizationNavBar />
      
      <main className="min-h-screen bg-gray-50">
        {/* Sticky Container for Filters */}
        <div className="sticky top-[4.5rem] z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/80 shadow-sm">
          <div className="max-w-screen-xl mx-auto px-4">
            <div className="flex justify-between items-center py-3">
              {/* Search and Primary Filters */}
              <div className="flex flex-col lg:flex-row gap-3 items-center w-full">
                {/* Search Bar */}
                <div className="relative flex-grow">
                  <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <Input 
                    placeholder="Search organizations by name, services, or location..." 
                    className="pl-10 w-full h-10 rounded-full bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                {/* Primary Filters */}
                <div className="flex flex-wrap gap-2 items-center">
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger className="w-40 h-10">
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="toronto">Toronto</SelectItem>
                      <SelectItem value="vancouver">Vancouver</SelectItem>
                      <SelectItem value="calgary">Calgary</SelectItem>
                      <SelectItem value="montreal">Montreal</SelectItem>
                      <SelectItem value="ottawa">Ottawa</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedCompanySize} onValueChange={setSelectedCompanySize}>
                    <SelectTrigger className="w-40 h-10">
                      <SelectValue placeholder="Company Size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sizes</SelectItem>
                      <SelectItem value="1-10">1-10 employees</SelectItem>
                      <SelectItem value="11-50">11-50 employees</SelectItem>
                      <SelectItem value="51-200">51-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="500+">500+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedRating} onValueChange={setSelectedRating}>
                    <SelectTrigger className="w-32 h-10">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Ratings</SelectItem>
                      <SelectItem value="4.5+">4.5+ stars</SelectItem>
                      <SelectItem value="4.0+">4.0+ stars</SelectItem>
                      <SelectItem value="3.5+">3.5+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFiltersModal(true)}
                    className="h-10 px-4"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    More Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-screen-xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Find Organizations</h1>
                <p className="text-gray-600 mt-2">Connect with other organizations in your industry</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant={activeTab === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab('all')}
                  >
                    All Organizations
                  </Button>
                  <Button
                    variant={activeTab === 'saved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab('saved')}
                  >
                    Saved ({savedOrganizations.length})
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500 mt-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-gray-400" />
                <strong>{filteredOrganizations.length}</strong> organizations found
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                Avg. response time: <strong>4 hours</strong>
              </div>
            </div>
          </div>

          {/* Organization Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedOrganizations.map(organization => (
              <OrganizationCard
                key={organization.id}
                {...organization}
                onSave={toggleSaved}
                isSaved={savedOrganizations.includes(organization.id)}
                showConnectionButton={true}
                userId={organization.userId}
                onConnectionChange={(status) => handleConnectionChange(organization.id, status)}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => handlePageChange(currentPage - 1)}
                      className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => handlePageChange(page)}
                        className={currentPage === page ? 'bg-blue-600 text-white' : 'cursor-pointer'}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => handlePageChange(currentPage + 1)}
                      className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>

        {/* Advanced Filters Modal */}
        <Dialog open={showFiltersModal} onOpenChange={setShowFiltersModal}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Advanced Filters
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Service Areas */}
              <div>
                <Label className="text-base font-semibold mb-3 block">Service Areas</Label>
                <div className="grid grid-cols-2 gap-3">
                  {['Vocational Assessment', 'Return-to-Work', 'Case Management', 'Disability Management', 'Ergonomic Assessment', 'Career Development', 'Wellness Programs', 'Rehabilitation Services'].map(area => (
                    <div key={area} className="flex items-center space-x-2">
                      <Checkbox
                        id={area}
                        checked={selectedServiceAreas.includes(area)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedServiceAreas(prev => [...prev, area]);
                          } else {
                            setSelectedServiceAreas(prev => prev.filter(a => a !== area));
                          }
                        }}
                      />
                      <Label htmlFor={area} className="text-sm">{area}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Projects Completed */}
              <div>
                <Label className="text-base font-semibold mb-3 block">Projects Completed</Label>
                <Select value={selectedProjects} onValueChange={setSelectedProjects}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select minimum projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any number</SelectItem>
                    <SelectItem value="10+">10+ projects</SelectItem>
                    <SelectItem value="25+">25+ projects</SelectItem>
                    <SelectItem value="50+">50+ projects</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Member Since */}
              <div>
                <Label className="text-base font-semibold mb-3 block">Member Since</Label>
                <Select value={selectedMemberSince} onValueChange={setSelectedMemberSince}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timeframe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any time</SelectItem>
                    <SelectItem value="last-3-months">Last 3 months</SelectItem>
                    <SelectItem value="last-6-months">Last 6 months</SelectItem>
                    <SelectItem value="last-year">Last year</SelectItem>
                    <SelectItem value="over-year">Over a year ago</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Regions */}
              <div>
                <Label className="text-base font-semibold mb-3 block">Regions</Label>
                <div className="grid grid-cols-2 gap-3">
                  {['Ontario', 'British Columbia', 'Alberta', 'Quebec', 'Manitoba', 'Nova Scotia', 'Saskatchewan', 'New Brunswick'].map(region => (
                    <div key={region} className="flex items-center space-x-2">
                      <Checkbox
                        id={region}
                        checked={selectedRegions.includes(region)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedRegions(prev => [...prev, region]);
                          } else {
                            setSelectedRegions(prev => prev.filter(r => r !== region));
                          }
                        }}
                      />
                      <Label htmlFor={region} className="text-sm">{region}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button onClick={clearAllFilters} variant="outline" className="flex-1">
                  Clear All
                </Button>
                <Button onClick={() => setShowFiltersModal(false)} className="flex-1">
                  Apply Filters
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </>
  );
};

export default Organizations; 