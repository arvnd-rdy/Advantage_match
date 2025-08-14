import React, { useEffect, useState } from 'react';
import ConsultantLayout from '@/components/ConsultantLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, MessageSquare, Clock, CheckCircle, FileText, ArrowRight, Loader2 } from 'lucide-react';
import { applicationService } from '@/services/applicationService';
import { Link } from 'react-router-dom';

// Helper function to format date
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString();
};

// Helper function to get status badge variant
const getStatusVariant = (status) => {
  switch (status?.toLowerCase()) {
    case 'approved':
    case 'accepted':
      return 'default';
    case 'pending':
    case 'submitted':
      return 'outline';
    case 'rejected':
    case 'withdrawn':
      return 'destructive';
    default:
      return 'secondary';
  }
};

const ApplicationCard = ({ application }) => {
  const { consultingRequest } = application;
  const statusText = application.status || 'Submitted';
  const submittedDate = formatDate(application.submitted_at);
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">
              {consultingRequest?.project_title || 'Job Application'}
            </CardTitle>
            <CardDescription>
              {consultingRequest?.organization?.organizationProfile?.company_name || 'Organization'}
            </CardDescription>
          </div>
          <Badge variant={getStatusVariant(statusText)}>
            {statusText.charAt(0).toUpperCase() + statusText.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-2" />
            <span>Applied {submittedDate}</span>
          </div>
          {application.proposed_rate && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Your Rate:</span> ${application.proposed_rate}/hr
            </div>
          )}
          {application.estimated_duration && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Duration:</span> {application.estimated_duration}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" size="sm">
          <MessageSquare className="h-4 w-4 mr-2"/>Message
        </Button>
        <Link to={`/consultant/jobs`}>
          <Button size="sm">
            View Job <ArrowRight className="h-4 w-4 ml-2"/>
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

const EmptyState = ({ title, description }) => (
  <div className="text-center py-16 px-6 bg-gray-50 rounded-lg border-2 border-dashed">
    <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
    <p className="text-gray-500 mt-2">{description}</p>
    <Link to="/consultant/jobs">
      <Button className="mt-4">Find New Opportunities</Button>
    </Link>
  </div>
);

const ConsultantMyJobs = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true);
        const applicationsData = await applicationService.getMyApplications();
        setApplications(applicationsData);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
        setError('Failed to load your applications');
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // Filter applications by status
  const activeApplications = applications.filter(app => 
    ['approved', 'accepted'].includes(app.status?.toLowerCase())
  );
  const pendingApplications = applications.filter(app => 
    ['pending', 'submitted', 'under_review'].includes(app.status?.toLowerCase())
  );
  const completedApplications = applications.filter(app => 
    ['completed', 'closed'].includes(app.status?.toLowerCase())
  );

  return (
    <ConsultantLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Jobs</h1>
          <p className="text-gray-600 mt-1">Track and manage your job applications and contracts.</p>
        </div>
        
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active">Active Gigs ({activeApplications.length})</TabsTrigger>
            <TabsTrigger value="applications">Applications ({pendingApplications.length})</TabsTrigger>
            <TabsTrigger value="past">Past Gigs ({completedApplications.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="active">
            <div className="grid gap-6 mt-6">
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="ml-2">Loading your active gigs...</span>
                </div>
              ) : error ? (
                <div className="text-center py-16 text-red-500">
                  <p>{error}</p>
                </div>
              ) : activeApplications.length > 0 ? (
                activeApplications.map(application => (
                  <ApplicationCard key={application.id} application={application} />
                ))
              ) : (
                <EmptyState 
                  title="No Active Gigs" 
                  description="Your active projects will appear here once a contract starts." 
                />
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="applications">
            <div className="grid gap-6 mt-6">
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="ml-2">Loading your applications...</span>
                </div>
              ) : error ? (
                <div className="text-center py-16 text-red-500">
                  <p>{error}</p>
                </div>
              ) : pendingApplications.length > 0 ? (
                pendingApplications.map(application => (
                  <ApplicationCard key={application.id} application={application} />
                ))
              ) : (
                <EmptyState 
                  title="No Applications" 
                  description="When you apply for jobs, you can track their status here." 
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="past">
            <div className="grid gap-6 mt-6">
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="ml-2">Loading your past gigs...</span>
                </div>
              ) : error ? (
                <div className="text-center py-16 text-red-500">
                  <p>{error}</p>
                </div>
              ) : completedApplications.length > 0 ? (
                completedApplications.map(application => (
                  <ApplicationCard key={application.id} application={application} />
                ))
              ) : (
                <EmptyState 
                  title="No Past Gigs" 
                  description="Your completed projects and work history will be stored here." 
                />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ConsultantLayout>
  );
};

export default ConsultantMyJobs; 