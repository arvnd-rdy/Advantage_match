import api from './api';

export interface ConsultingRequestData {
  requestTitle: string;
  requestType: string;
  description: string;
  requiredExpertise: string[];
  experienceLevel: string;
  engagementType: string;
  workMode: string;
  projectScope: string;
  startDate: Date;
  endDate?: Date;
  applicationDeadline: Date;
  teamEnvironment?: string;
  location?: string;
  budgetType: string;
  budgetMin?: string;
  budgetMax?: string;
  currency: string;
  ndaRequired: boolean;
  paymentTerms: string;
  additionalTerms?: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  communicationMethod: string;
  attachments?: File[];
  ndaFile?: File | null;
}

// Map frontend field names to backend field names
const mapToBackendFormat = (data: ConsultingRequestData) => {
  console.log('Frontend data being mapped:', data);
  
  const mappedData = {
    project_title: data.requestTitle,
    consulting_type: data.requestType,
    description: data.description,
    expertise_level: data.experienceLevel,
    duration: data.projectScope,
    budget_type: data.budgetType,
    budget_min: data.budgetMin ? parseFloat(data.budgetMin) : null,
    budget_max: data.budgetMax ? parseFloat(data.budgetMax) : null,
    work_modes: data.workMode,
    location: data.location || null,
    application_deadline: data.applicationDeadline,
    contact_person: data.contactPerson,
    contact_email: data.contactEmail,
    contact_phone: data.contactPhone,
    communication_method: data.communicationMethod,
    status: 'open',
    // New fields that now exist in the database
    required_expertise: JSON.stringify(data.requiredExpertise || []),
    engagement_type: data.engagementType,
    start_date: data.startDate,
    end_date: data.endDate || null,
    currency: data.currency,
    nda_required: data.ndaRequired,
    payment_terms: data.paymentTerms,
    additional_terms: data.additionalTerms || null,
    team_environment: data.teamEnvironment || null
  };
  
  console.log('Mapped data being sent to backend:', mappedData);
  return mappedData;
};

// Create FormData with files
const createFormDataWithFiles = (data: ConsultingRequestData): FormData => {
  const formData = new FormData();
  const mappedData = mapToBackendFormat(data);
  
  // Append all the mapped data fields
  Object.keys(mappedData).forEach(key => {
    const value = mappedData[key as keyof typeof mappedData];
    if (value !== null && value !== undefined) {
      formData.append(key, value.toString());
    }
  });
  
  // Append attachments using the new 'files' field name
  if (data.attachments && data.attachments.length > 0) {
    data.attachments.forEach((file) => {
      formData.append('files', file);
    });
  }
  
  // Append NDA file with a recognizable name pattern
  if (data.ndaFile) {
    // Rename the file to include 'nda' in the name so backend can identify it
    const ndaFileName = data.ndaFile.name.toLowerCase().includes('nda') 
      ? data.ndaFile.name 
      : `nda_${data.ndaFile.name}`;
    
    const renamedNdaFile = new File([data.ndaFile], ndaFileName, {
      type: data.ndaFile.type,
      lastModified: data.ndaFile.lastModified,
    });
    
    formData.append('files', renamedNdaFile);
  }
  
  return formData;
};

export const consultingRequestService = {
  // Create a new consulting request
  createRequest: async (data: ConsultingRequestData) => {
    try {
      const hasFiles = (data.attachments && data.attachments.length > 0) || data.ndaFile;
      
      if (hasFiles) {
        // Use FormData for file uploads
        const formData = createFormDataWithFiles(data);
        const response = await api.post('/consulting-requests', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } else {
        // Use JSON for requests without files
        const mappedData = mapToBackendFormat(data);
        const response = await api.post('/consulting-requests', mappedData);
        return response.data;
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create consulting request');
    }
  },

  // Save as draft
  saveDraft: async (data: Partial<ConsultingRequestData>) => {
    try {
      const mappedData = data.requestTitle ? mapToBackendFormat(data as ConsultingRequestData) : data;
      const response = await api.post('/consulting-requests/draft', mappedData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to save draft');
    }
  },

  // Get organization's requests
  getOrganizationRequests: async (params?: { status?: string; page?: number; limit?: number }) => {
    try {
      const response = await api.get('/consulting-requests/my-requests', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch requests');
    }
  },

  // Get single request by ID
  getRequestById: async (id: string) => {
    try {
      const response = await api.get(`/consulting-requests/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch request');
    }
  },

  // Update existing request
  updateRequest: async (id: string, data: ConsultingRequestData) => {
    try {
      const hasFiles = (data.attachments && data.attachments.length > 0) || data.ndaFile;
      
      if (hasFiles) {
        // Use FormData for file uploads
        const formData = createFormDataWithFiles(data);
        const response = await api.put(`/consulting-requests/${id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } else {
        // Use JSON for requests without files
        const mappedData = mapToBackendFormat(data);
        const response = await api.put(`/consulting-requests/${id}`, mappedData);
        return response.data;
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update request');
    }
  },

  // Delete request
  deleteRequest: async (id: string) => {
    try {
      const response = await api.delete(`/consulting-requests/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete request');
    }
  },

  // Get public requests (for consultants)
  getPublicRequests: async (params?: { 
    consultingType?: string; 
    expertiseLevel?: string; 
    budgetMin?: number; 
    budgetMax?: number; 
    workModes?: string;
    page?: number; 
    limit?: number;
  }) => {
    try {
      const response = await api.get('/consulting-requests/public', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch public requests');
    }
  }
};
