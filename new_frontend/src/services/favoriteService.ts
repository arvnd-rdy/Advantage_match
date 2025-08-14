import api from './api';

export interface FavoriteJob {
  id: number;
  user_id: number;
  request_id: number;
  created_at: string;
}

export const favoriteService = {
  // Add job to favorites
  addToFavorites: async (requestId: number) => {
    try {
      const response = await api.post('/favorites', {
        entityType: 'consulting_request',
        entityId: requestId
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add to favorites');
    }
  },

  // Remove job from favorites
  removeFromFavorites: async (requestId: number) => {
    try {
      const response = await api.delete(`/favorites/consulting_request/${requestId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove from favorites');
    }
  },

  // Get all favorite jobs
  getFavoriteJobs: async (params?: { page?: number; limit?: number }) => {
    try {
      const response = await api.get('/favorites', {
        params: {
          entityType: 'consulting_request',
          ...params
        }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch favorite jobs');
    }
  },

  // Check if a job is favorited
  isFavorited: async (requestId: number) => {
    try {
      const response = await api.get(`/favorites/check/consulting_request/${requestId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to check favorite status');
    }
  },

  // Get favorite job IDs (for quick lookup)
  getFavoriteJobIds: async () => {
    try {
      const response = await api.get('/favorites/ids', {
        params: {
          entityType: 'consulting_request'
        }
      });
      return response.data.data.ids || [];
    } catch (error: any) {
      console.error('Failed to fetch favorite job IDs:', error);
      return [];
    }
  }
};
