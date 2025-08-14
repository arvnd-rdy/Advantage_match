
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardHeader from '@/components/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  MessageSquare, 
  User, 
  Calendar,
  MapPin,
  DollarSign,
  Clock,
  Users,
  Eye,
  Briefcase,
  Target,
  FileText,
  Loader2,
  AlertCircle,
  Shield,
  Paperclip
} from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { consultingRequestService } from '@/services/consultingRequestService';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

// Mock data for request details
const mockRequest = {
  id: '1',
  title: 'Vocational Assessment Expert for Return-to-Work Program',
  type: 'Vocational Assessment Services',
  description: 'We are seeking an experienced vocational assessment specialist to help develop and implement a comprehensive return-to-work program for our clients with disabilities. The ideal candidate will have extensive experience in conducting vocational evaluations, developing individualized rehabilitation plans, and collaborating with multidisciplinary teams.',
  expertiseLevel: 'Advanced',
  duration: 'Long-term (3+ months)',
  budgetType: 'Hourly Rate',
  budgetMin: 150,
  budgetMax: 250,
  workModes: ['Remote', 'Hybrid'],
  location: 'Boston, MA',
  deadline: '2024-02-15',
  contactPerson: 'Emma Rodriguez',
  contactEmail: 'emma@techvision.com',
  contactPhone: '(555) 123-4567',
  status: 'Open',
  datePosted: '2024-01-15',
  applicants: [
    {
      id: '1',
      name: 'Dr. Sarah Johnson',
      title: 'Senior Vocational Rehabilitation Counselor',
      experience: 'Expert-Level (15+ years)',
      specializations: ['Vocational Assessment', 'Return-to-Work', 'Disability Management'],
      appliedDate: '2024-01-16',
      status: 'Shortlisted',
      location: 'Boston, MA',
      hourlyRate: '$180',
    },
    {
      id: '2',
      name: 'Michael Chen',
      title: 'Vocational Assessment Specialist',
      experience: 'Advanced (10 years)',
      specializations: ['Vocational Assessment', 'Career Planning', 'Job Placement'],
      appliedDate: '2024-01-17',
      status: 'Applied',
      location: 'Cambridge, MA',
      hourlyRate: '$165',
    },
    {
      id: '3',
      name: 'Lisa Thompson',
      title: 'Rehabilitation Counselor',
      experience: 'Senior-Level (8 years)',
      specializations: ['Vocational Assessment', 'Assistive Technology', 'Case Management'],
      appliedDate: '2024-01-18',
      status: 'Viewed',
      location: 'Remote',
      hourlyRate: '$155',
    },
  ],
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Applied': return 'bg-blue-100 text-blue-800';
    case 'Viewed': return 'bg-yellow-100 text-yellow-800';
    case 'Shortlisted': return 'bg-green-100 text-green-800';
    case 'Interviewing': return 'bg-purple-100 text-purple-800';
    case 'Hired': return 'bg-emerald-100 text-emerald-800';
    case 'Rejected': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const RequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedApplicant, setSelectedApplicant] = useState<string | null>(null);
  const [request, setRequest] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRequestDetails();
    }
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setIsLoading(true);
      const response = await consultingRequestService.getRequestById(id!);
      if (response.success && response.data) {
        setRequest(response.data.request);
      } else {
        setError('Failed to load request details');
      }
    } catch (error: any) {
      console.error('Error fetching request:', error);
      setError(error.message || 'Failed to load request details');
      toast({
        title: 'Error',
        description: 'Failed to load request details',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = (applicantId: string, newStatus: string) => {
    console.log(`Updating applicant ${applicantId} status to ${newStatus}`);
    // Here you would update the status in your backend
  };

  const handleDelete = async () => {
    try {
      await consultingRequestService.deleteRequest(id!);
      toast({
        title: 'Success',
        description: 'Request deleted successfully',
      });
      navigate('/organization/manage-requests');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete request',
        variant: 'destructive',
      });
    }
    setShowDeleteDialog(false);
  };

  const getExperienceLevelLabel = (level: string) => {
    const levels: Record<string, string> = {
      'entry': 'Entry Level',
      'intermediate': 'Intermediate',
      'senior': 'Senior Level',
      'expert': 'Expert/Specialist'
    };
    return levels[level] || level;
  };

  const getEngagementTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'project': 'Project-based',
      'ongoing': 'Ongoing Support',
      'retainer': 'Retainer',
      'consultation': 'One-time Consultation'
    };
    return types[type] || type;
  };

  const getWorkModeLabel = (mode: string) => {
    const modes: Record<string, string> = {
      'remote': 'Remote Only',
      'onsite': 'On-site Only',
      'hybrid': 'Hybrid',
      'flexible': 'Flexible'
    };
    return modes[mode] || mode;
  };

  const getProjectScopeLabel = (scope: string) => {
    const scopes: Record<string, string> = {
      'small': 'Small Scope (1-2 weeks)',
      'medium': 'Medium Scope (2-8 weeks)',
      'large': 'Large Scope (2-6 months)',
      'enterprise': 'Enterprise (6+ months)'
    };
    return scopes[scope] || scope;
  };

  const getBudgetTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'hourly': 'Hourly Rate',
      'fixed': 'Fixed Project Fee',
      'retainer': 'Monthly Retainer',
      'milestone': 'Milestone-based'
    };
    return types[type] || type;
  };

  if (isLoading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <DashboardSidebar />
          <div className="flex-1">
            <DashboardHeader userName="Organization" userRole="organization" />
            <main className="p-6 max-w-7xl mx-auto">
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading request details...</span>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (error || !request) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <DashboardSidebar />
          <div className="flex-1">
            <DashboardHeader userName="Organization" userRole="organization" />
            <main className="p-6 max-w-7xl mx-auto">
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Error Loading Request</h2>
                <p className="text-gray-600 mb-4">{error || 'Request not found'}</p>
                <Link to="/organization/manage-requests">
                  <Button variant="outline">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Requests
                  </Button>
                </Link>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        
        <div className="flex-1">
          <DashboardHeader 
            userName="Tech Solutions Inc."
            userRole="organization"
          />
          
          <main className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
              <Link to="/organization/manage-requests">
                <Button variant="ghost" size="sm" className="mb-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Requests
                </Button>
              </Link>
              
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{request.project_title}</h1>
                  <div className="flex items-center gap-4 text-gray-600">
                    <span>Posted on {format(new Date(request.created_at), 'MMM dd, yyyy')}</span>
                    <Badge className={getStatusColor(request.status)}>
                      {request.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/organization/edit-request/${id}`} state={{ from: "view" }}>
                    <Button variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Request
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    className="text-red-600 hover:text-red-700"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Request Details */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Request Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Type of Consulting</h4>
                      <p className="text-gray-600">{request.consulting_type}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                      <p className="text-gray-600 whitespace-pre-wrap">{request.description}</p>
                    </div>
                    
                    {/* Required Expertise */}
                    {request.required_expertise && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Required Expertise</h4>
                        <div className="flex flex-wrap gap-2">
                          {JSON.parse(request.required_expertise).map((expertise: string, index: number) => (
                            <Badge key={index} variant="secondary">
                              {expertise}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Expertise Level</h4>
                        <p className="text-gray-600">{getExperienceLevelLabel(request.expertise_level)}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Duration</h4>
                        <p className="text-gray-600">{getProjectScopeLabel(request.duration)}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Engagement Type</h4>
                        <p className="text-gray-600">{getEngagementTypeLabel(request.engagement_type)}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Work Mode</h4>
                        <p className="text-gray-600">{getWorkModeLabel(request.work_modes)}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Budget</h4>
                        <p className="text-gray-600">
                          {request.currency} ${request.budget_min}
                          {request.budget_max && ` - $${request.budget_max}`}
                          {' '}({getBudgetTypeLabel(request.budget_type)})
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Payment Terms</h4>
                        <p className="text-gray-600">{request.payment_terms}</p>
                      </div>
                    </div>
                    
                    {request.location && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Location</h4>
                        <p className="text-gray-600 flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          {request.location}
                        </p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Start Date</h4>
                        <p className="text-gray-600 flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {request.start_date ? format(new Date(request.start_date), 'MMM dd, yyyy') : 'Flexible'}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Application Deadline</h4>
                        <p className="text-gray-600 flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {format(new Date(request.application_deadline), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    
                    {request.nda_required && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                          <Shield className="h-4 w-4 mr-2" />
                          NDA Required
                        </h4>
                        <p className="text-gray-600">Consultants must sign a Non-Disclosure Agreement</p>
                      </div>
                    )}
                    
                    {request.additional_terms && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Additional Terms</h4>
                        <p className="text-gray-600">{request.additional_terms}</p>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Status</h4>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Attachments Section */}
                {request.attachments && request.attachments.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Paperclip className="h-5 w-5" />
                        Attachments
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {request.attachments.map((attachment: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                              <FileText className="h-5 w-5 text-gray-500" />
                              <div>
                                <p className="text-sm font-medium">{attachment.filename || `Document ${index + 1}`}</p>
                                <p className="text-xs text-gray-500">{attachment.size || 'Size unknown'}</p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                              <a href={`/${attachment.path}`} target="_blank" rel="noopener noreferrer">
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </a>
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {/* NDA Document Section */}
                {request.nda_file && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        NDA Document
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-blue-500" />
                          <div>
                            <p className="text-sm font-medium">{request.nda_file.filename || 'Non-Disclosure Agreement'}</p>
                            <p className="text-xs text-gray-500">Required for all consultants</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={`/${request.nda_file.path}`} target="_blank" rel="noopener noreferrer">
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              {/* Right Side: Management Actions */}
              <div className="flex flex-col gap-6">
                {/* Quick Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Request Analytics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total Applications</span>
                      <span className="font-semibold text-lg">0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Shortlisted</span>
                      <span className="font-semibold text-lg text-green-600">0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">New Applications</span>
                      <span className="font-semibold text-lg text-blue-600">0</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Days Remaining</span>
                      <span className="font-semibold text-lg text-orange-600">
                        {Math.max(0, Math.ceil((new Date(request.application_deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Management Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Link to={`/organization/request/${id}/applicants`} className="w-full">
                      <Button variant="outline" className="w-full justify-start">
                        <Users className="h-4 w-4 mr-2" />
                        View All Applicants
                      </Button>
                    </Link>
                    <Button variant="outline" className="w-full justify-start" onClick={() => console.log('Share request')}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Share Request
                    </Button>
                    <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700" onClick={() => console.log('Close request')}>
                      <Clock className="h-4 w-4 mr-2" />
                      Close Request
                    </Button>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Contact Person</label>
                      <p className="text-sm text-gray-900">{request.contact_person}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Email</label>
                      <p className="text-sm text-gray-900">{request.contact_email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Phone</label>
                      <p className="text-sm text-gray-900">{request.contact_phone}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Preferred Communication</label>
                      <p className="text-sm text-gray-900 capitalize">{request.communication_method}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Request</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete this request? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleDelete}>
                    Delete Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RequestDetail;
