import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, Mail, Star, StarOff, Download, Loader2 } from 'lucide-react';
import { applicationService } from '@/services/applicationService';
import { consultingRequestService } from '@/services/consultingRequestService';
import { useToast } from '@/hooks/use-toast';
import OrganizationNavBar from '@/components/OrganizationNavBar';

interface Application {
  id: number;
  proposal_text: string;
  proposed_rate: number;
  estimated_duration: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  consultant: {
    id: number;
    name: string;
    first_name: string;
    last_name: string;
    profile_image?: string;
    bio?: string;
    skills?: string;
    expertise_areas?: string;
    hourly_rate?: number;
    years_experience?: number;
    location?: string;
    availability?: string;
    portfolio_url?: string;
    linkedin_url?: string;
  }
}

interface RequestInfo {
  id: number;
  project_title: string;
  status: string;
}

const ApplicantsList = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [requestInfo, setRequestInfo] = useState<RequestInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showShortlists, setShowShortlists] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [messageModal, setMessageModal] = useState<{ open: boolean; application?: Application }>({ open: false });

  useEffect(() => {
    if (id) {
      fetchApplications();
    }
  }, [id]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await applicationService.getRequestApplications(parseInt(id!));
      
      console.log('Applications response:', response);
      setApplications(response.applications || []);
      
      // Set request info from response if available, otherwise fetch separately
      if (response.request_info) {
        setRequestInfo(response.request_info);
      } else {
        const requestResponse = await consultingRequestService.getRequestById(id!);
        if (requestResponse.success && requestResponse.data) {
          setRequestInfo({
            id: requestResponse.data.request.id,
            project_title: requestResponse.data.request.project_title,
            status: requestResponse.data.request.status
          });
        }
      }
    } catch (error: any) {
      console.error('Error fetching applications:', error);
      setError(error.message || 'Failed to load applications');
      toast({
        title: 'Error',
        description: 'Failed to load applications',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <OrganizationNavBar />
        <main className="container mx-auto py-10 px-6">
          <div className="flex items-center gap-4 mb-4">
            <Link to="/organization/manage-requests">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading applications...</span>
          </div>
        </main>
      </>
    );
  }

  if (error || !requestInfo) {
    return (
      <>
        <OrganizationNavBar />
        <main className="container mx-auto py-10 px-6">
          <div className="flex items-center gap-4 mb-4">
            <Link to="/organization/manage-requests">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-2">Error Loading Applications</h1>
            <p className="text-gray-600 mb-4">{error || 'Request not found'}</p>
          </div>
        </main>
      </>
    );
  }

  // Filter applications based on shortlist preference (temporarily disabled)
  const filteredApplicants = applications; // showShortlists ? applications.filter(a => a.shortlisted) : applications;

  const toggleShortlist = (id: number) => {
    // TODO: Implement shortlist functionality
    console.log('Toggle shortlist for application:', id);
  };

  const handleSelect = (id: number) => {
    setSelected(sel => sel.includes(id.toString()) ? sel.filter(s => s !== id.toString()) : [...sel, id.toString()]);
  };

  const bulkAction = (action: string) => {
    console.log('Bulk action:', action, 'for applications:', selected);
    // TODO: Implement bulk actions
    setSelected([]);
  };

  return (
    <main className="container mx-auto py-10 px-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/organization/manage-requests">
            <Button variant="ghost" size="sm" className="text-gray-700 hover:text-gray-900">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Applications for "{requestInfo?.project_title}"</h1>
        </div>
        <label className="flex items-center gap-2 text-base text-gray-600 cursor-pointer font-medium">
          <input type="checkbox" checked={showShortlists} onChange={e => setShowShortlists(e.target.checked)} className="form-checkbox h-5 w-5 text-blue-600 rounded-md focus:ring-blue-500" />
          Show only shortlists
        </label>
      </div>
      <Card className="shadow-xl rounded-xl overflow-hidden border border-gray-200">
        <CardHeader className="px-6 py-5 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <CardTitle className="text-2xl font-semibold text-gray-800">Applicants ({filteredApplicants.length})</CardTitle>
          {selected.length > 0 && (
            <div className="flex gap-3">
              <Button size="sm" onClick={() => bulkAction('Shortlisted')} className="bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md shadow-sm">
                Shortlist Selected
              </Button>
              <Button size="sm" onClick={() => bulkAction('Rejected')} className="bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-sm">
                Reject Selected
              </Button>
              <Button size="sm" onClick={() => setMessageModal({ open: true })} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-sm">
                Send Message
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 rounded focus:ring-blue-500" checked={selected.length === filteredApplicants.length && filteredApplicants.length > 0} onChange={e => setSelected(e.target.checked ? filteredApplicants.map(a => a.id) : [])} />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Consultant</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Applied On</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Rate & Duration</th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Proposal</th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Shortlist</th>
                  <th scope="col" className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Message</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApplicants.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-5 text-center text-gray-500">No applicants found.</td></tr>
                ) : filteredApplicants.map(application => (
                  <tr key={application.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 rounded focus:ring-blue-500" checked={selected.includes(application.id.toString())} onChange={() => handleSelect(application.id)} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link to={`/organization/consultants/${application.consultant.id}?jobId=${id}`} className="text-sm font-medium text-blue-600 hover:underline hover:text-blue-700">{application.consultant.name}</Link>
                      <div className="text-xs text-gray-500 mt-1">{application.consultant.location}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(application.submitted_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                        application.status === 'accepted' ? 'bg-green-100 text-green-800' : 
                        application.status === 'rejected' ? 'bg-red-100 text-red-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <div className="text-xs text-gray-600">
                        <div className="font-medium">${application.proposed_rate}/hr</div>
                        <div>{application.estimated_duration}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <div className="max-w-xs truncate text-xs text-gray-600">
                        {application.proposal_text}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <button onClick={() => toggleShortlist(application.id)} title="Shortlist Applicant" className="focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 rounded-full">
                        <StarOff className="h-5 w-5 text-gray-400 hover:text-yellow-500" />
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <Button size="icon" variant="ghost" onClick={() => setMessageModal({ open: true, application })} title="Message Applicant" className="text-gray-500 hover:text-gray-700 transition-colors duration-200">
                        <Mail className="h-5 w-5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      {/* Messaging Modal (mock) */}
      {messageModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-lg transform transition-all duration-300 ease-out sm:my-8 sm:w-full sm:max-w-lg">
            <h2 className="text-2xl font-bold mb-5 text-gray-800">Message {messageModal.application ? messageModal.application.consultant.name : 'Selected Applicants'}</h2>
            <div className="border border-gray-200 rounded-md p-4 h-36 mb-5 overflow-y-auto text-sm text-gray-600 bg-gray-50 font-mono">
              (Mock) Previous messages for this job will appear here.
            </div>
            <textarea className="w-full border border-gray-300 rounded-md p-3 mb-5 focus:ring-blue-500 focus:border-blue-500 text-gray-700 placeholder-gray-400 resize-y" rows={4} placeholder="Type your message..."></textarea>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setMessageModal({ open: false })} className="text-gray-700 border-gray-300 hover:bg-gray-100 hover:text-gray-800 font-medium">
                Cancel
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                Send Message
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ApplicantsList;
