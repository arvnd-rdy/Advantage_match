import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Building2, Users, Globe, MapPin, Phone, Mail, Award, FileText, Shield, Star, Calendar, MessageSquare, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data - in real app this would come from API
const mockOrganizationData = {
  id: '1',
  orgName: 'Tech Solutions Inc.',
  companySize: '51-200',
  description: 'Tech Solutions is a leading provider of innovative software solutions for enterprises. We specialize in digital transformation, cloud migration, and custom software development. Our team of experts has decades of combined experience helping businesses leverage technology to achieve their strategic goals.',
  serviceAreas: ['Vocational Evaluation', 'Case Management', 'Job Development'],
  website: 'https://www.techsolutions.com',
  logo: null,
  country: 'US',
  state: 'CA',
  city: 'San Francisco',
  street: '123 Main Street',
  zip: '94105',
  timezone: 'America/Los_Angeles',
  contacts: [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      jobTitle: 'HR Director',
      email: 'john.smith@techsolutions.com',
      phone: '+1-555-123-4567',
      preferred: 'email'
    },
    {
      id: '2',
      firstName: 'Sarah',
      lastName: 'Johnson',
      jobTitle: 'Operations Manager',
      email: 'sarah.johnson@techsolutions.com',
      phone: '+1-555-987-6543',
      preferred: 'phone'
    }
  ],
  consultingTypes: ['Vocational Evaluation', 'Case Management'],
  duration: 'medium',
  budgetType: 'fixed',
  budgetValue: '15000',
  currency: 'USD',
  workModes: ['remote', 'hybrid'],
  expertiseLevel: 'intermediate',
  memberSince: 'May 2024',
  projectsCompleted: 25,
  averageRating: 4.8,
  totalReviews: 12
};

const OrganizationPublicProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  // In real app, fetch organization data by ID
  const organization = mockOrganizationData;

  const handleContact = () => {
    toast({
      title: "Contact Initiated",
      description: "Your message has been sent to the organization.",
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getWorkModeIcon = (mode: string) => {
    switch (mode) {
      case 'remote': return '🌐';
      case 'on-site': return '🏢';
      case 'hybrid': return '↔️';
      default: return '🌐';
    }
  };

  const getWorkModeLabel = (mode: string) => {
    switch (mode) {
      case 'remote': return 'Remote';
      case 'on-site': return 'On-site';
      case 'hybrid': return 'Hybrid';
      default: return 'Remote';
    }
  };

  const getDurationLabel = (duration: string) => {
    switch (duration) {
      case 'short': return 'Short-term (< 3 mo)';
      case 'medium': return 'Medium (3–6 mo)';
      case 'long': return 'Long (> 6 mo)';
      default: return 'Medium (3–6 mo)';
    }
  };

  const getBudgetTypeLabel = (type: string) => {
    switch (type) {
      case 'hourly': return 'Hourly Rate';
      case 'fixed': return 'Fixed Project Fee';
      case 'retainer': return 'Monthly Retainer';
      default: return 'Fixed Project Fee';
    }
  };

  const getExpertiseLabel = (level: string) => {
    switch (level) {
      case 'entry': return 'Entry';
      case 'intermediate': return 'Intermediate';
      case 'advanced': return 'Advanced';
      default: return 'Intermediate';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with back button */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} />
            Back to Search
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner and Profile Pic */}
        <div className="relative mb-8">
          <div className="h-40 md:h-56 bg-gradient-to-r from-blue-200 to-green-200 rounded-b-2xl overflow-hidden relative">
          </div>
          <div className="absolute left-8 -bottom-12 flex items-end gap-4">
            <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-lg flex items-center justify-center text-5xl font-bold text-gray-500 overflow-hidden">
              <Avatar className="w-full h-full">
                <AvatarImage src={organization.logo || "/placeholder.svg"} />
                <AvatarFallback className="bg-blue-600 text-white text-3xl font-bold">
                  {organization.orgName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>

        {/* Name, Title, Location, Action Buttons */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-16 mb-6 gap-4 px-4">
          <div>
            <div className="text-2xl font-bold flex items-center gap-2">
              {organization.orgName}
              <Badge className="bg-green-100 text-green-800">
                <Shield className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            </div>
            <div className="text-gray-700 font-medium mt-1">{organization.serviceAreas.join(', ')} • {organization.companySize} employees</div>
            <div className="text-gray-500 mt-1 flex items-center gap-2">
              <MapPin size={16} /> {organization.city}, {organization.state}, {organization.country}
            </div>
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-500" />
                <span>{organization.averageRating} ({organization.totalReviews} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Member since {organization.memberSince}</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4" />
                <span>{organization.projectsCompleted} projects completed</span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleContact}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Contact Organization
            </Button>
            <Button 
              variant="outline" 
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-lg font-semibold"
            >
              <Globe className="h-4 w-4 mr-2" />
              Visit Website
            </Button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* About Us Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                  About Us
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-gray-700 leading-relaxed">
                  {organization.description}
                </div>
              </CardContent>
            </Card>

            {/* Service Areas Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="h-5 w-5 text-blue-600" />
                  Service Areas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {organization.serviceAreas.map(area => (
                    <Badge key={area} variant="secondary">
                      {area}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Key Contacts Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                  Key Contacts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {organization.contacts.map(contact => (
                    <div key={contact.id} className="p-4 border rounded-lg">
                      <div className="font-medium">{contact.firstName} {contact.lastName}</div>
                      <div className="text-sm text-gray-600">{contact.jobTitle}</div>
                      <div className="text-sm text-gray-500 mt-2 space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {contact.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3" />
                          {contact.phone}
                        </div>
                      </div>
                      <Badge variant="secondary" className="mt-2">
                        Preferred: {contact.preferred}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Consulting Requirements Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Building2 className="h-6 w-6 text-blue-600" />
                  Consulting Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Types of Consulting Services</h4>
                    <div className="flex flex-wrap gap-2">
                      {organization.consultingTypes.map(type => (
                        <Badge key={type} variant="secondary">
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Engagement Duration</h4>
                      <p className="text-gray-600">{getDurationLabel(organization.duration)}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Budget Structure</h4>
                      <p className="text-gray-600">{organization.budgetValue} {organization.currency} ({getBudgetTypeLabel(organization.budgetType)})</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Work Modes</h4>
                    <div className="flex flex-wrap gap-2">
                      {organization.workModes.map(mode => (
                        <Badge key={mode} variant="secondary">
                          {getWorkModeIcon(mode)} {getWorkModeLabel(mode)}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Expertise Level</h4>
                    <p className="text-gray-600">{getExpertiseLabel(organization.expertiseLevel)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Organization Stats Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                  Organization Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{organization.projectsCompleted}</div>
                    <div className="text-sm text-gray-600">Projects Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{organization.averageRating}</div>
                    <div className="text-sm text-gray-600">Average Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{organization.totalReviews}</div>
                    <div className="text-sm text-gray-600">Total Reviews</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{organization.companySize}</div>
                    <div className="text-sm text-gray-600">Company Size</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationPublicProfile;
