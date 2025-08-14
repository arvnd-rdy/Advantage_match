
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganizationNavBar from '@/components/OrganizationNavBar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Camera, Building2, Users, Globe, Calendar, Star, Shield, TrendingUp, Award, MapPin, Phone, Mail, Pencil, Plus, Trash2, MessageSquare, Settings, FileText, Bell, Briefcase, CheckCircle, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { uploadOrganizationLogo, deleteUploadedFile } from '@/services/uploadService';
import { getCurrentOrganizationProfile, OrganizationProfileData } from '@/services/profileService';

// Constants from onboarding
const VOCATIONAL_SKILLS = [
  'Vocational Evaluation', 'Psycho Vocational Evaluation', 'Transferable Skills Analysis', 'Labour Market Survey',
  'Case Management', 'Job Development', 'Job Placement', 'Career Counselling', 'Return to Work Planning',
  'Disability Management', 'Functional Capacity Evaluation', 'Ergonomic Assessment', 'Medical-Legal Assessment',
  'Expert Testimony', 'Workplace Accommodation', 'Rehabilitation Planning', 'Life Care Planning', 'Coaching',
];

const CONSULTING_TYPES = [
  'Transferable Skills Analysis', 'Vocational Evaluation', 'Psycho Vocational Evaluation', 'Labour Market Survey',
  'Case Management', 'Job Development', 'Job Placement', 'Career Counselling', 'Return to Work Planning',
  'Disability Management', 'Functional Capacity Evaluation', 'Ergonomic Assessment', 'Medical-Legal Assessment',
  'Expert Testimony', 'Workplace Accommodation', 'Rehabilitation Planning', 'Life Care Planning', 'Coaching', 'Other'
];

const COUNTRY_OPTIONS = [
  { code: 'CA', name: 'Canada' },
  { code: 'US', name: 'United States' },
];

const TIMEZONE_OPTIONS = [
  'America/Toronto', 'America/Vancouver', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'UTC'
];

const CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP'];

const DURATIONS = [
  { value: 'short', label: 'Short-term (< 3 mo)' },
  { value: 'medium', label: 'Medium (3–6 mo)' },
  { value: 'long', label: 'Long (> 6 mo)' },
];

const BUDGET_TYPES = [
  { value: 'hourly', label: 'Hourly Rate' },
  { value: 'fixed', label: 'Fixed Project Fee' },
  { value: 'retainer', label: 'Monthly Retainer' },
];

const WORK_MODES = [
  { value: 'remote', label: 'Remote', icon: '🌐' },
  { value: 'on-site', label: 'On-site', icon: '🏢' },
  { value: 'hybrid', label: 'Hybrid', icon: '↔️' },
];

const EXPERTISE_LEVELS = [
  { value: 'entry', label: 'Entry', desc: 'Suitable for basic tasks or support.' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Solid experience, can handle most needs.' },
  { value: 'advanced', label: 'Advanced', desc: 'Expert-level, for complex or high-stakes projects.' },
];

const COMMUNICATION_PREFERENCES = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'video', label: 'Video Call' },
  { value: 'platform', label: 'Platform Messages' },
  { value: 'in-person', label: 'In-Person' }
];

const REPORTING_FREQUENCIES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'bi-weekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'project-end', label: 'Project End Only' },
  { value: 'custom', label: 'Custom Schedule' }
];

interface ContactEntry {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  preferred: string;
}

const OrganizationProfile = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Basic Info State
  const [orgName, setOrgName] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [description, setDescription] = useState('');
  const [serviceAreas, setServiceAreas] = useState<string[]>([]);
  const [website, setWebsite] = useState('');
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [zip, setZip] = useState('');
  const [timezone, setTimezone] = useState('');

  // Contacts State
  const [contacts, setContacts] = useState<ContactEntry[]>([]);
  const [editingContact, setEditingContact] = useState<ContactEntry | null>(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // Consulting Requirements State
  const [consultingTypes, setConsultingTypes] = useState<string[]>([]);
  const [duration, setDuration] = useState('');
  const [budgetType, setBudgetType] = useState('');
  const [budgetValue, setBudgetValue] = useState('');
  const [currency, setCurrency] = useState('');
  const [workModes, setWorkModes] = useState<string[]>([]);
  const [expertiseLevel, setExpertiseLevel] = useState('');

  // Default Settings State
  const [defaultBudget, setDefaultBudget] = useState('');
  const [defaultCurrency, setDefaultCurrency] = useState('');
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState('');
  const [communicationPreferences, setCommunicationPreferences] = useState<string[]>([]);
  const [reportingFrequency, setReportingFrequency] = useState('');
  const [ndaRequired, setNdaRequired] = useState(false);
  const [ndaTemplate, setNdaTemplate] = useState('');
  const [contractTemplate, setContractTemplate] = useState('');
  const [autoApprove, setAutoApprove] = useState(false);
  const [approvalThreshold, setApprovalThreshold] = useState('');
  const [notifications, setNotifications] = useState({
    newApplications: true,
    consultantMessages: true,
    projectUpdates: true,
    paymentReminders: true,
    systemAlerts: true
  });

  // UI State
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<OrganizationProfileData | null>(null);

  // Fetch organization profile data on component mount
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const response = await getCurrentOrganizationProfile();
        
        if (response.success && response.data.profile) {
          const profile = response.data.profile;
          setProfileData(profile);
          
          // Map API data to component state
          setOrgName(profile.company_name || '');
          setCompanySize(profile.company_size || '');
          setDescription(profile.description || '');
          setServiceAreas(profile.service_areas || []);
          setWebsite(profile.website || '');
          setLogoPreview(profile.logo_url ? `/uploads/avatars/${profile.logo_url}` : null);
          setCountry(profile.country || '');
          setState(profile.state || '');
          setCity(profile.city || '');
          setStreet(profile.street || '');
          setZip(profile.zip || '');
          setTimezone(profile.timezone || '');
          
          // Set contacts (mock data structure for now)
          if (profile.contacts && Array.isArray(profile.contacts)) {
            setContacts(profile.contacts);
          }
          
          // Set consulting requirements
          setConsultingTypes(profile.consulting_types || []);
          setDuration(profile.duration || '');
          setBudgetType(profile.budget_type || '');
          setBudgetValue(profile.budget_value || '');
          setCurrency(profile.currency || '');
          setWorkModes(profile.work_modes || []);
          setExpertiseLevel(profile.expertise_level || '');
          
          // Set default settings (these might need separate API endpoints or be part of profile)
          setDefaultBudget(profile.budget_value || '');
          setDefaultCurrency(profile.currency || '');
          // Other default settings can be added when available in API
        }
      } catch (error) {
        console.error('Failed to fetch organization profile:', error);
        toast({
          title: "Error",
          description: "Failed to load organization profile. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, [toast]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploadingLogo(true);
      try {
        const uploadedFilename = await uploadOrganizationLogo(file);
        setLogoPreview(URL.createObjectURL(file));
        toast({
          title: "Logo Updated",
          description: "Your organization logo has been updated successfully.",
        });
      } catch (error) {
        toast({
          title: "Upload Failed",
          description: "Failed to upload logo. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsUploadingLogo(false);
      }
    }
  };

  const handleAddContact = () => {
    setEditingContact({
      id: Date.now().toString(),
      firstName: '',
      lastName: '',
      jobTitle: '',
      email: '',
      phone: '',
      preferred: 'email'
    });
    setContactModalOpen(true);
  };

  const handleEditContact = (contact: ContactEntry) => {
    setEditingContact(contact);
    setContactModalOpen(true);
  };

  const handleDeleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    toast({
      title: "Contact Removed",
      description: "Contact has been removed successfully.",
    });
  };

  const handleSaveContact = (contact: ContactEntry) => {
    if (editingContact?.id) {
      setContacts(prev => 
        prev.map(c => c.id === editingContact.id ? contact : c)
      );
    } else {
      setContacts(prev => [...prev, contact]);
    }
    setContactModalOpen(false);
    setEditingContact(null);
    toast({
      title: "Contact Saved",
      description: "Contact information has been saved successfully.",
    });
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading organization profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner and Profile Pic */}
        <div className="relative mb-8">
          <div className="h-40 md:h-56 bg-gradient-to-r from-blue-200 to-green-200 rounded-b-2xl overflow-hidden relative">
            <label className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-2 cursor-pointer shadow hover:bg-opacity-100 transition" title="Edit Banner">
              <Pencil size={20} />
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>
          <div className="absolute left-8 -bottom-12 flex items-end gap-4">
            <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-lg flex items-center justify-center text-5xl font-bold text-gray-500 overflow-hidden relative cursor-pointer">
              <Avatar className="w-full h-full">
                <AvatarImage src={logoPreview || "/placeholder.svg"} />
                <AvatarFallback className="bg-blue-600 text-white text-3xl font-bold">
                  {orgName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2 cursor-pointer shadow hover:bg-blue-700 transition">
                <Camera className="h-4 w-4 text-white" />
                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleLogoChange} />
              </label>
            </div>
          </div>
        </div>

        {/* Name, Title, Location */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-16 mb-6 gap-4 px-4">
          <div>
            <div className="text-2xl font-bold flex items-center gap-2">
              {orgName}
              <Badge className="bg-green-100 text-green-800">
                <Shield className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            </div>
            <div className="text-gray-700 font-medium mt-1">{serviceAreas.join(', ')} • {companySize} employees</div>
            <div className="text-gray-500 mt-1 flex items-center gap-2">
              <MapPin size={16} /> {city}, {state}, {country}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-4 mb-6">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <Pencil className="h-4 w-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="public" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Public View
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Main Content Grid */}
        {activeTab === 'profile' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-1 space-y-6">
            {/* Basic Info Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  Basic Information
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingSection(editingSection === 'basic' ? null : 'basic')}
                >
                  <Pencil size={16} />
                </Button>
              </CardHeader>
              <CardContent>
                {editingSection === 'basic' ? (
                  <div className="space-y-4">
                    <div>
                      <Label>Organization Name</Label>
                      <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                    </div>
                    <div>
                      <Label>Company Size</Label>
                      <Select value={companySize} onValueChange={setCompanySize}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-10">1-10 employees</SelectItem>
                          <SelectItem value="11-50">11-50 employees</SelectItem>
                          <SelectItem value="51-200">51-200 employees</SelectItem>
                          <SelectItem value="201-500">201-500 employees</SelectItem>
                          <SelectItem value="500+">500+ employees</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                                         <div>
                       <Label>Website</Label>
                       <Input value={website} onChange={(e) => setWebsite(e.target.value)} />
                     </div>
                     <div className="grid grid-cols-2 gap-2">
                       <div>
                         <Label>Country</Label>
                         <Select value={country} onValueChange={setCountry}>
                           <SelectTrigger>
                             <SelectValue />
                           </SelectTrigger>
                           <SelectContent>
                             {COUNTRY_OPTIONS.map(country => (
                               <SelectItem key={country.code} value={country.code}>
                                 {country.name}
                               </SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                       </div>
                       <div>
                         <Label>State</Label>
                         <Input value={state} onChange={(e) => setState(e.target.value)} />
                       </div>
                     </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>City</Label>
                        <Input value={city} onChange={(e) => setCity(e.target.value)} />
                      </div>
                      <div>
                        <Label>ZIP Code</Label>
                        <Input value={zip} onChange={(e) => setZip(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <Label>Street Address</Label>
                      <Input value={street} onChange={(e) => setStreet(e.target.value)} />
                    </div>
                    <div>
                      <Label>Timezone</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIMEZONE_OPTIONS.map(tz => (
                            <SelectItem key={tz} value={tz}>
                              {tz.replace('America/', '')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingSection(null)}>Save</Button>
                      <Button variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
                    </div>
                  </div>
                                 ) : (
                   <div className="space-y-3 text-sm">
                     <div><span className="font-medium">Name:</span> {orgName}</div>
                     <div><span className="font-medium">Size:</span> {companySize} employees</div>
                     <div><span className="font-medium">Website:</span> <a href={website} className="text-blue-600 hover:underline">{website}</a></div>
                     <div><span className="font-medium">Address:</span> {street}, {city}, {state} {zip}</div>
                     <div><span className="font-medium">Timezone:</span> {timezone.replace('America/', '')}</div>
                   </div>
                 )}
              </CardContent>
            </Card>

            {/* Service Areas Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="h-5 w-5 text-blue-600" />
                  Service Areas
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingSection(editingSection === 'services' ? null : 'services')}
                >
                  <Pencil size={16} />
                </Button>
              </CardHeader>
              <CardContent>
                {editingSection === 'services' ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {VOCATIONAL_SKILLS.map(skill => (
                        <Badge
                          key={skill}
                          variant={serviceAreas.includes(skill) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => setServiceAreas(prev => 
                            prev.includes(skill) 
                              ? prev.filter(s => s !== skill)
                              : [...prev, skill]
                          )}
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingSection(null)}>Save</Button>
                      <Button variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {serviceAreas.map(area => (
                      <Badge key={area} variant="secondary">
                        {area}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Subscription Status */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Star className="h-5 w-5 text-blue-600" />
                  Subscription Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Plan</span>
                    <Badge className="bg-blue-100 text-blue-800">Business Pro</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Status</span>
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Searches Used</span>
                    <span className="font-semibold">45/50</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '90%'}}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Us Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FileText className="h-6 w-6 text-blue-600" />
                  About Us
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingSection(editingSection === 'about' ? null : 'about')}
                >
                  <Pencil size={16} />
                </Button>
              </CardHeader>
              <CardContent>
                {editingSection === 'about' ? (
                  <div className="space-y-4">
                    <div>
                      <Label>Company Description</Label>
                      <Textarea 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell us about your organization, mission, values, or what you do..."
                        className="min-h-[150px]"
                      />
                      <p className="text-sm text-gray-500 mt-2">
                        This description will be visible to consultants and can help them understand your organization better.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingSection(null)}>Save</Button>
                      <Button variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {description ? (
                      <div className="text-gray-700 leading-relaxed">
                        {description}
                      </div>
                    ) : (
                      <div className="text-gray-500 italic text-center py-8">
                        <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>No description added yet.</p>
                        <p className="text-sm">Click the edit button to add a description about your organization.</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contacts Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Users className="h-6 w-6 text-blue-600" />
                  Key Contacts
                </CardTitle>
                <Button onClick={handleAddContact} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contacts.map(contact => (
                    <div key={contact.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{contact.firstName} {contact.lastName}</div>
                        <div className="text-sm text-gray-600">{contact.jobTitle}</div>
                        <div className="text-sm text-gray-500">{contact.email} • {contact.phone}</div>
                        <Badge variant="secondary" className="mt-1">
                          Preferred: {contact.preferred}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditContact(contact)}>
                          <Pencil size={16} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteContact(contact.id)}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Consulting Requirements Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                  Consulting Requirements
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingSection(editingSection === 'requirements' ? null : 'requirements')}
                >
                  <Pencil size={16} />
                </Button>
              </CardHeader>
              <CardContent>
                {editingSection === 'requirements' ? (
                  <div className="space-y-4">
                    <div>
                      <Label>Types of Consulting Services</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {CONSULTING_TYPES.map(type => (
                          <Badge
                            key={type}
                            variant={consultingTypes.includes(type) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => setConsultingTypes(prev => 
                              prev.includes(type) 
                                ? prev.filter(t => t !== type)
                                : [...prev, type]
                            )}
                          >
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Engagement Duration</Label>
                        <Select value={duration} onValueChange={setDuration}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {DURATIONS.map(d => (
                              <SelectItem key={d.value} value={d.value}>
                                {d.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Budget Structure</Label>
                        <Select value={budgetType} onValueChange={setBudgetType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BUDGET_TYPES.map(b => (
                              <SelectItem key={b.value} value={b.value}>
                                {b.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Budget Value</Label>
                        <Input value={budgetValue} onChange={(e) => setBudgetValue(e.target.value)} />
                      </div>
                      <div>
                        <Label>Currency</Label>
                        <Select value={currency} onValueChange={setCurrency}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CURRENCIES.map(c => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>Work Modes</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {WORK_MODES.map(mode => (
                          <Badge
                            key={mode.value}
                            variant={workModes.includes(mode.value) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => setWorkModes(prev => 
                              prev.includes(mode.value) 
                                ? prev.filter(m => m !== mode.value)
                                : [...prev, mode.value]
                            )}
                          >
                            {mode.icon} {mode.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Expertise Level</Label>
                      <Select value={expertiseLevel} onValueChange={setExpertiseLevel}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EXPERTISE_LEVELS.map(level => (
                            <SelectItem key={level.value} value={level.value}>
                              {level.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingSection(null)}>Save</Button>
                      <Button variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <span className="font-medium">Services:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {consultingTypes.map(type => (
                          <Badge key={type} variant="secondary">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><span className="font-medium">Duration:</span> {DURATIONS.find(d => d.value === duration)?.label}</div>
                      <div><span className="font-medium">Budget:</span> {budgetValue} {currency} ({BUDGET_TYPES.find(b => b.value === budgetType)?.label})</div>
                    </div>
                    <div>
                      <span className="font-medium">Work Modes:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {workModes.map(mode => (
                          <Badge key={mode} variant="secondary">
                            {WORK_MODES.find(w => w.value === mode)?.icon} {WORK_MODES.find(w => w.value === mode)?.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div><span className="font-medium">Expertise Level:</span> {EXPERTISE_LEVELS.find(e => e.value === expertiseLevel)?.label}</div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Default Settings Card */}
            <Card className="bg-white rounded-xl shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Settings className="h-6 w-6 text-blue-600" />
                  Default Settings & Preferences
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setEditingSection(editingSection === 'defaults' ? null : 'defaults')}
                >
                  <Pencil size={16} />
                </Button>
              </CardHeader>
              <CardContent>
                {editingSection === 'defaults' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Default Budget</Label>
                        <Input value={defaultBudget} onChange={(e) => setDefaultBudget(e.target.value)} />
                      </div>
                      <div>
                        <Label>Default Currency</Label>
                        <Select value={defaultCurrency} onValueChange={setDefaultCurrency}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CURRENCIES.map(c => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>Default Payment Terms</Label>
                      <Input value={defaultPaymentTerms} onChange={(e) => setDefaultPaymentTerms(e.target.value)} />
                    </div>
                    <div>
                      <Label>Communication Preferences</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {COMMUNICATION_PREFERENCES.map(pref => (
                          <Badge
                            key={pref.value}
                            variant={communicationPreferences.includes(pref.value) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => setCommunicationPreferences(prev => 
                              prev.includes(pref.value) 
                                ? prev.filter(p => p !== pref.value)
                                : [...prev, pref.value]
                            )}
                          >
                            {pref.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Reporting Frequency</Label>
                      <Select value={reportingFrequency} onValueChange={setReportingFrequency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {REPORTING_FREQUENCIES.map(freq => (
                            <SelectItem key={freq.value} value={freq.value}>
                              {freq.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={ndaRequired} 
                        onCheckedChange={setNdaRequired}
                      />
                      <Label>NDA Required by Default</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={autoApprove} 
                        onCheckedChange={setAutoApprove}
                      />
                      <Label>Auto-approve Consultants</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setEditingSection(null)}>Save</Button>
                      <Button variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div><span className="font-medium">Default Budget:</span> {defaultBudget} {defaultCurrency}</div>
                      <div><span className="font-medium">Payment Terms:</span> {defaultPaymentTerms}</div>
                    </div>
                    <div>
                      <span className="font-medium">Communication:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {communicationPreferences.map(pref => (
                          <Badge key={pref} variant="secondary">
                            {COMMUNICATION_PREFERENCES.find(p => p.value === pref)?.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div><span className="font-medium">Reporting:</span> {REPORTING_FREQUENCIES.find(f => f.value === reportingFrequency)?.label}</div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        <span>NDA Required: {ndaRequired ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        <span>Auto-approve: {autoApprove ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
        ) : (
          // Public View Content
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
                    {description}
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
                    {serviceAreas.map(area => (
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
                    {contacts.map(contact => (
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
                        {consultingTypes.map(type => (
                          <Badge key={type} variant="secondary">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Engagement Duration</h4>
                        <p className="text-gray-600">
                          {duration === 'short' ? 'Short-term (< 3 mo)' : 
                           duration === 'medium' ? 'Medium (3–6 mo)' : 'Long (> 6 mo)'}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Budget Structure</h4>
                        <p className="text-gray-600">
                          {budgetValue} {currency} ({budgetType === 'hourly' ? 'Hourly Rate' : 
                           budgetType === 'fixed' ? 'Fixed Project Fee' : 'Monthly Retainer'})
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Work Modes</h4>
                      <div className="flex flex-wrap gap-2">
                        {workModes.map(mode => (
                          <Badge key={mode} variant="secondary">
                            {mode === 'remote' ? '🌐 Remote' : 
                             mode === 'on-site' ? '🏢 On-site' : '↔️ Hybrid'}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Expertise Level</h4>
                      <p className="text-gray-600">
                        {expertiseLevel === 'entry' ? 'Entry' : 
                         expertiseLevel === 'intermediate' ? 'Intermediate' : 'Advanced'}
                      </p>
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
                      <div className="text-2xl font-bold text-blue-600">25</div>
                      <div className="text-sm text-gray-600">Projects Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">4.8</div>
                      <div className="text-sm text-gray-600">Average Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">12</div>
                      <div className="text-sm text-gray-600">Total Reviews</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{companySize}</div>
                      <div className="text-sm text-gray-600">Company Size</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex justify-center gap-4">
          <Button variant="outline" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg font-semibold">
            <TrendingUp className="h-5 w-5 mr-2" />
            Analytics Dashboard
          </Button>
        </div>
      </div>

      {/* Contact Modal */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingContact?.id ? 'Edit Contact' : 'Add New Contact'}</DialogTitle>
          </DialogHeader>
          {editingContact && (
            <ContactForm 
              contact={editingContact}
              onSave={handleSaveContact}
              onCancel={() => setContactModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Contact Form Component
const ContactForm = ({ contact, onSave, onCancel }: { 
  contact: ContactEntry; 
  onSave: (contact: ContactEntry) => void; 
  onCancel: () => void;
}) => {
  const [form, setForm] = useState(contact);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) newErrors.lastName = 'Last name is required.';
    if (!form.jobTitle.trim()) newErrors.jobTitle = 'Job title is required.';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Valid email is required.';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required.';
    if (!form.preferred) newErrors.preferred = 'Preferred method is required.';
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>First Name</Label>
          <Input 
            value={form.firstName} 
            onChange={(e) => setForm(prev => ({ ...prev, firstName: e.target.value }))}
          />
          {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
        </div>
        <div>
          <Label>Last Name</Label>
          <Input 
            value={form.lastName} 
            onChange={(e) => setForm(prev => ({ ...prev, lastName: e.target.value }))}
          />
          {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
        </div>
      </div>
      <div>
        <Label>Job Title</Label>
        <Input 
          value={form.jobTitle} 
          onChange={(e) => setForm(prev => ({ ...prev, jobTitle: e.target.value }))}
        />
        {errors.jobTitle && <p className="text-red-500 text-sm">{errors.jobTitle}</p>}
      </div>
      <div>
        <Label>Email</Label>
        <Input 
          type="email"
          value={form.email} 
          onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
        />
        {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
      </div>
      <div>
        <Label>Phone</Label>
        <Input 
          value={form.phone} 
          onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
        />
        {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
      </div>
      <div>
        <Label>Preferred Communication Method</Label>
        <RadioGroup value={form.preferred} onValueChange={(value) => setForm(prev => ({ ...prev, preferred: value }))}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="email" id="email" />
            <Label htmlFor="email">Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="phone" id="phone" />
            <Label htmlFor="phone">Phone</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="message" id="message" />
            <Label htmlFor="message">In-platform Message</Label>
          </div>
        </RadioGroup>
        {errors.preferred && <p className="text-red-500 text-sm">{errors.preferred}</p>}
      </div>
      <div className="flex gap-2">
        <Button type="submit">Save Contact</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
};

const PageWithNav = () => (
  <>
    <OrganizationNavBar />
    <OrganizationProfile />
  </>
);

export default PageWithNav;
