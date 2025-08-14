import api from './api';

export interface ApplicationData {
  proposal_text: string;
  proposed_rate: number;
  estimated_duration: string;
}

export interface Application {
  id: number;
  consulting_request_id: number;
  consultant_id: number;
  proposal_text: string;
  proposed_rate: number;
  estimated_duration: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  consultingRequest?: {
    id: number;
    project_title: string;
    consulting_type: string;
    description: string;
    budget_min: number;
    budget_max: number;
    currency: string;
    location: string;
    organization?: {
      id: number;
      name: string;
      organizationProfile?: {
        company_name: string;
        industry: string;
      };
    };
  };
}

export const applicationService = {
  // Apply to a consulting request
  applyToRequest: async (requestId: number, applicationData: ApplicationData): Promise<Application> => {
    const response = await api.post(`/consulting-requests/${requestId}/apply`, applicationData);
    return response.data.data.application;
  },

  // Check if user has applied to a specific request
  checkApplicationStatus: async (requestId: number): Promise<{hasApplied: boolean, application: Application | null}> => {
    const response = await api.get(`/consulting-requests/${requestId}/application-status`);
    return response.data.data;
  },

  // Get consultant's applications
  getMyApplications: async (): Promise<Application[]> => {
    const response = await api.get('/consulting-requests/my-applications');
    return response.data.data.applications;
  },

  // Update an application
  updateApplication: async (applicationId: number, applicationData: Partial<ApplicationData>): Promise<Application> => {
    const response = await api.put(`/consulting-requests/applications/${applicationId}`, applicationData);
    return response.data.data.application;
  },

  // Withdraw an application
  withdrawApplication: async (applicationId: number): Promise<void> => {
    await api.delete(`/consulting-requests/applications/${applicationId}`);
  },

  // Get applications for a specific request (for organizations)
  getRequestApplications: async (requestId: number): Promise<{applications: Application[], request_info: any}> => {
    const response = await api.get(`/consulting-requests/${requestId}/applications`);
    return response.data.data;
  },
};
