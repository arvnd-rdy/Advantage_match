import api from './api';

export interface ConsultantSearchResult {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  user?: any;
  title: string;
  professional_title?: string;
  location: string;
  city?: string;
  province?: string;
  country?: string;
  availability: string;
  availability_status?: string;
  expertise: string[];
  skills?: string[];
  hourlyRate: string;
  hourly_rate?: number;
  avatarUrl?: string;
  avatar?: string;
  description: string;
  bio?: string;
  specialization?: string;
  experience_years?: number;
  services_offered?: string[];
  languages?: any[];
  certifications?: any[];
  education?: any[];
  work_experience?: any[];
  licenses?: any[];
  rating?: number;
  reviews_count?: number;
  is_verified?: boolean;
  website_url?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  company?: string;
  designations?: string[];
  work_preferences?: any;
  travel_preferences?: any;
  availability_details?: any;
  payment_preferences?: any;
  total_projects?: number;
}

export interface SearchFilters {
  searchTerm?: string;
  location?: string;
  skills?: string[];
  priceRange?: string;
  availability?: string;
  languages?: string[];
  certifications?: string[];
  experience?: string;
  page?: number;
  limit?: number;
}

export interface SearchResponse {
  consultants: ConsultantSearchResult[];
  total: number;
  page: number;
  totalPages: number;
  filters: {
    locations: string[];
    skills: string[];
    priceRanges: string[];
    availabilityTypes: string[];
  };
}

// Transform backend consultant data to match frontend interface
export const transformConsultantData = (consultant: any): ConsultantSearchResult => {
  const profile = consultant.profile || consultant;
  const user = profile.user || consultant.user || {};

  const safeParseJSON = (data: any, fallback: any = []) => {
    if (data === null || data === undefined) {
        return fallback;
    }
    if (typeof data === 'string') {
      try {
        return JSON.parse(data);
      } catch (e) {
        return fallback;
      }
    }
    if (Array.isArray(data) || (typeof data === 'object' && data !== null)) {
        return data;
    }
    return fallback;
  };
  
  const formatAvatarUrl = (avatar?: string) => {
    if (!avatar) return '';
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar;
    }
    if (avatar.startsWith('/uploads/')) {
      return `http://localhost:5000${avatar}`;
    }
    return `http://localhost:5000/uploads/avatars/${avatar}`;
  };

  const buildLocation = () => {
    const parts = [profile.city, profile.province].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : profile.location || 'Location not specified';
  };
  
  const name = (user.first_name && user.last_name)
      ? `${user.first_name} ${user.last_name}`
      : (profile.first_name && profile.last_name)
      ? `${profile.first_name} ${profile.last_name}`
      : user.email || profile.first_name || profile.name || consultant.name || 'Unknown Consultant';

  const email = user.email || profile.email || (profile.verification_data && profile.verification_data.emailAddress) || '';
      
  return {
    id: profile.id?.toString() || user.id?.toString() || consultant.user_id?.toString() || consultant.id?.toString(),
    user_id: profile.user_id?.toString() || user.id?.toString(),
    name: name,
    email: email,
    user: user,
    title: profile.professional_title || profile.title || profile.specialization || 'Consultant',
    professional_title: profile.professional_title || profile.title,
    location: buildLocation(),
    city: profile.city,
    province: profile.province,
    country: profile.country,
    availability: profile.availability_status || 'Not specified',
    availability_status: profile.availability_status,
    expertise: safeParseJSON(profile.expertise_areas, []),
    skills: safeParseJSON(profile.skills, []),
    hourlyRate: profile.hourly_rate ? `$${profile.hourly_rate}` : 'N/A',
    hourly_rate: profile.hourly_rate || 0,
    avatarUrl: formatAvatarUrl(profile.avatar || user.profile_picture),
    avatar: profile.avatar || user.profile_picture,
    description: profile.bio || 'No description available.',
    bio: profile.bio,
    specialization: profile.specialization,
    experience_years: profile.experience_years || 0,
    services_offered: safeParseJSON(profile.services_offered, []),
    languages: safeParseJSON(profile.languages, []),
    certifications: safeParseJSON(profile.certifications, []),
    education: safeParseJSON(profile.education, []),
    work_experience: safeParseJSON(profile.work_experience, []),
    licenses: safeParseJSON(profile.licenses, []),
    rating: profile.rating || 0,
    reviews_count: profile.total_reviews || 0,
    is_verified: profile.verification_status === 'completed',
    website_url: profile.website_url || profile.website,
    linkedin_url: profile.linkedin_url,
    github_url: profile.github_url,
    portfolio_url: profile.portfolio_url,
    company: profile.company,
    designations: safeParseJSON(profile.designations, []),
    work_preferences: safeParseJSON(profile.work_preferences, {}),
    travel_preferences: safeParseJSON(profile.travel_preferences, {}),
    availability_details: safeParseJSON(profile.availability, []),
    payment_preferences: safeParseJSON(profile.payment_preferences, {}),
    total_projects: profile.total_projects || 0,
  };
};

export const searchConsultants = async (filters: SearchFilters = {}): Promise<SearchResponse> => {
  try {
    const params = new URLSearchParams();
    
    if (filters.searchTerm) params.append('search', filters.searchTerm);
    if (filters.location && filters.location !== 'all') params.append('location', filters.location);
    if (filters.skills && filters.skills.length > 0) {
      filters.skills.forEach(skill => params.append('skills[]', skill));
    }
    if (filters.priceRange && filters.priceRange !== 'all') params.append('price_range', filters.priceRange);
    if (filters.availability && filters.availability !== 'all') params.append('availability', filters.availability);
    if (filters.languages && filters.languages.length > 0) {
      filters.languages.forEach(lang => params.append('languages[]', lang));
    }
    if (filters.certifications && filters.certifications.length > 0) {
      filters.certifications.forEach(cert => params.append('certifications[]', cert));
    }
    if (filters.experience && filters.experience !== 'all') params.append('experience', filters.experience);
    
    params.append('page', (filters.page || 1).toString());
    params.append('limit', (filters.limit || 15).toString());

    const response = await api.get(`/consultant-profiles/search?${params.toString()}`);
    
    if (response.data.success) {
      const consultants = response.data.data.consultants.map(transformConsultantData);
      
      return {
        consultants,
        total: response.data.data.total || consultants.length,
        page: response.data.data.page || 1,
        totalPages: response.data.data.totalPages || Math.ceil(consultants.length / (filters.limit || 15)),
        filters: response.data.data.filters || {
          locations: [],
          skills: [],
          priceRanges: ['$0-75', '$75-100', '$100-125', '$125+'],
          availabilityTypes: ['Full-time', 'Part-time', 'Contract', 'Flexible']
        }
      };
    } else {
      throw new Error(response.data.message || 'Failed to search consultants');
    }
  } catch (error: any) {
    console.error('Error searching consultants:', error);
    
    // Return empty results on error, but don't throw to prevent UI breakage
    return {
      consultants: [],
      total: 0,
      page: 1,
      totalPages: 1,
      filters: {
        locations: [],
        skills: [],
        priceRanges: ['$0-75', '$75-100', '$100-125', '$125+'],
        availabilityTypes: ['Full-time', 'Part-time', 'Contract', 'Flexible']
      }
    };
  }
};

export const getConsultantById = async (id: string): Promise<ConsultantSearchResult | null> => {
  try {
    const response = await api.get(`/consultant-profiles/profile/${id}`);
    
    if (response.data.success) {
      return transformConsultantData(response.data.data);
    } else {
      throw new Error(response.data.message || 'Failed to get consultant');
    }
  } catch (error: any) {
    console.error('Error getting consultant:', error);
    return null;
  }
};

export const saveConsultant = async (consultantId: string): Promise<boolean> => {
  try {
    const response = await api.post(`/organization-consultants/favorites/${consultantId}`);
    
    return response.data.success;
  } catch (error: any) {
    console.error('Error saving consultant:', error);
    
    // If the consultant is already in favorites, consider it a success
    if (error.response?.status === 400 && error.response?.data?.message === 'Consultant already in favorites') {
      return true;
    }
    
    return false;
  }
};

export const unsaveConsultant = async (consultantId: string): Promise<boolean> => {
  try {
    const response = await api.delete(`/organization-consultants/favorites/${consultantId}`);
    
    return response.data.success;
  } catch (error: any) {
    console.error('Error unsaving consultant:', error);
    return false;
  }
};

export const getSavedConsultants = async (): Promise<ConsultantSearchResult[]> => {
  try {
    const response = await api.get('/organization-consultants/favorites');
    
    if (response.data.success) {
      // The backend returns { data: { consultants: [...], pagination: {...} } }
      const consultants = response.data.data.consultants || [];
      return consultants.map((item: any) => {
        // Each item has { favoriteId, favoriteNotes, favoritedAt, consultant }
        // We need to transform the consultant data
        if (item.consultant) {
          return transformConsultantData(item.consultant);
        }
        return null;
      }).filter(Boolean); // Remove any null entries
    } else {
      throw new Error(response.data.message || 'Failed to get saved consultants');
    }
  } catch (error: any) {
    console.error('Error getting saved consultants:', error);
    return [];
  }
};
