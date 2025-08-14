import api from './api';

export interface RecommendationJob {
  id: number;
  project_title: string;
  consulting_type: string;
  description: string;
  expertise_level: string;
  duration: string;
  budget_type: string;
  budget_min: number | null;
  budget_max: number | null;
  work_modes: string;
  location: string;
  application_deadline: string;
  required_expertise: string;
  engagement_type: string;
  start_date: string | null;
  end_date: string | null;
  currency: string;
  nda_required: boolean;
  payment_terms: string;
  additional_terms: string | null;
  team_environment: string | null;
  created_at: string;
  updated_at: string;
  organization?: {
    id: number;
    first_name: string;
    last_name: string;
    profile_image: string | null;
    organizationProfile: {
      id: number;
      company_name: string;
      industry: string;
      company_size: string;
    };
  };
  recommendationScore: number;
  isSaved: boolean;
  hasApplied: boolean;
}

export interface RecommendationConsultant {
  id: number;
  user_id: number;
  title: string;
  bio: string | null;
  expertise_areas: string;
  experience_years: number;
  years_experience: number;
  skills: string;
  services: string;
  education: string;
  certifications: string;
  languages: string;
  hourly_rate: number;
  availability_status: string;
  location: string;
  timezone: string;
  website_url: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  verification_status: string;
  rating: number;
  total_reviews: number;
  total_projects: number;
  response_time_hours: number;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    first_name: string;
    last_name: string;
    profile_picture: string | null;
  };
  recommendationScore: number;
  isSaved: boolean;
}

export interface RecommendationResponse<T> {
  success: boolean;
  data: {
    jobs?: T[];
    consultants?: T[];
    pagination: {
      current_page: number;
      per_page: number;
      total: number;
      total_pages: number;
    };
    consultant?: {
      skills: string[];
      expertise: string[];
      hourly_rate: number;
      location: string;
      experience_years: number;
    };
    preferences?: {
      skills: string[];
      budgetRange: { min: number; max: number };
      location: string;
      experienceLevel: string;
    };
  };
}

class RecommendationService {
  // Get recommended jobs for consultants
  async getRecommendedJobs(page: number = 1, limit: number = 10): Promise<RecommendationResponse<RecommendationJob>> {
    try {
      const response = await api.get(`/recommendations/jobs?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recommended jobs:', error);
      throw new Error('Failed to fetch recommended jobs');
    }
  }

  // Get recommended consultants for organizations
  async getRecommendedConsultants(page: number = 1, limit: number = 10): Promise<RecommendationResponse<RecommendationConsultant>> {
    try {
      const response = await api.get(`/recommendations/consultants?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recommended consultants:', error);
      throw new Error('Failed to fetch recommended consultants');
    }
  }

  // Get personalized recommendations based on user role
  async getPersonalizedRecommendations(page: number = 1, limit: number = 10): Promise<RecommendationResponse<RecommendationJob | RecommendationConsultant>> {
    try {
      const response = await api.get(`/recommendations/personalized?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching personalized recommendations:', error);
      throw new Error('Failed to fetch personalized recommendations');
    }
  }

  // Get trending consultants
  async getTrendingConsultants(limit: number = 10): Promise<{ success: boolean; data: { consultants: RecommendationConsultant[] } }> {
    try {
      const response = await api.get(`/recommendations/trending?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching trending consultants:', error);
      throw new Error('Failed to fetch trending consultants');
    }
  }

  // Get featured consultants
  async getFeaturedConsultants(limit: number = 6): Promise<{ success: boolean; data: { consultants: RecommendationConsultant[] } }> {
    try {
      const response = await api.get(`/recommendations/featured?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching featured consultants:', error);
      throw new Error('Failed to fetch featured consultants');
    }
  }

  // Get similar consultants
  async getSimilarConsultants(consultantId: string, limit: number = 5): Promise<{ success: boolean; data: { consultants: RecommendationConsultant[] } }> {
    try {
      const response = await api.get(`/recommendations/consultants/similar/${consultantId}?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching similar consultants:', error);
      throw new Error('Failed to fetch similar consultants');
    }
  }

  // Record user interaction for improving recommendations
  async recordInteraction(itemType: 'job' | 'consultant', itemId: number, action: 'view' | 'save' | 'apply' | 'contact', metadata: any = {}): Promise<void> {
    try {
      await api.post('/recommendations/interactions', {
        itemType,
        itemId,
        action,
        metadata
      });
    } catch (error) {
      console.error('Error recording interaction:', error);
      // Don't throw error as this is not critical for user experience
    }
  }

  // Record job view
  async recordJobView(jobId: number): Promise<void> {
    await this.recordInteraction('job', jobId, 'view');
  }

  // Record consultant view
  async recordConsultantView(consultantId: number): Promise<void> {
    await this.recordInteraction('consultant', consultantId, 'view');
  }

  // Record job save
  async recordJobSave(jobId: number): Promise<void> {
    await this.recordInteraction('job', jobId, 'save');
  }

  // Record consultant save
  async recordConsultantSave(consultantId: number): Promise<void> {
    await this.recordInteraction('consultant', consultantId, 'save');
  }

  // Record job application
  async recordJobApplication(jobId: number): Promise<void> {
    await this.recordInteraction('job', jobId, 'apply');
  }

  // Record consultant contact
  async recordConsultantContact(consultantId: number): Promise<void> {
    await this.recordInteraction('consultant', consultantId, 'contact');
  }
}

export const recommendationService = new RecommendationService();
export default recommendationService; 