import api from './api';

export interface ConnectionRequest {
  id: string;
  organization_id: string;
  consultant_id: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  updated_at: string;
  organization?: {
    id: string;
    company_name: string;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      email: string;
    };
  };
  consultant?: {
    id: string;
    title: string;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      email: string;
    };
  };
}

export interface ConnectionStatus {
  id?: string;
  status: 'none' | 'pending' | 'accepted' | 'declined';
  created_at?: string;
  updated_at?: string;
}

export const connectionService = {
  // Send connection request from organization to consultant
  sendConnectionRequest: async (consultantId: string, message?: string): Promise<ConnectionRequest> => {
    const response = await api.post('/connection-requests', {
      consultant_id: consultantId,
      message: message || 'We would like to connect with you for potential collaboration.'
    });
    return response.data.data;
  },

  // Get connection status between organization and consultant
  getConnectionStatus: async (consultantId: string): Promise<ConnectionStatus> => {
    const response = await api.get(`/connection-requests/status/${consultantId}`);
    return response.data.data;
  },

  // Get connection requests for consultant (when logged in as consultant)
  getConsultantConnectionRequests: async (status: 'pending' | 'accepted' | 'declined' | 'all' = 'pending'): Promise<ConnectionRequest[]> => {
    const response = await api.get(`/connection-requests/consultant?status=${status}`);
    return response.data.data;
  },

  // Accept connection request (when logged in as consultant)
  acceptConnectionRequest: async (requestId: string): Promise<ConnectionRequest> => {
    const response = await api.put(`/connection-requests/${requestId}/accept`);
    return response.data.data;
  },

  // Decline connection request (when logged in as consultant)
  declineConnectionRequest: async (requestId: string): Promise<{ id: string; status: string }> => {
    const response = await api.put(`/connection-requests/${requestId}/decline`);
    return response.data.data;
  },

  // Get accepted connections for consultant
  getConsultantConnections: async (): Promise<ConnectionRequest[]> => {
    const response = await api.get('/connection-requests/consultant/connections');
    return response.data.data;
  },

  // Get accepted connections for organization
  getOrganizationConnections: async (): Promise<ConnectionRequest[]> => {
    const response = await api.get('/connection-requests/organization/connections');
    return response.data.data;
  }
}; 