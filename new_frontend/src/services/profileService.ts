import api from './api';

export interface ConsultantStep1Data {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  zip: string;
  timeZone: string;
  languages: Array<{ language: string; fluency: string }>;
  website?: string;
  avatarUrl?: string;
}

export interface OrganizationStep1Data {
  orgName: string;
  companySize: string;
  serviceAreas: string[];
  website?: string;
  country: string;
  state: string;
  city: string;
  street: string;
  zip: string;
  timezone: string;
  logoUrl?: string;
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  data?: {
    profile: {
      id: number;
      profile_completion_percentage: number;
      [key: string]: unknown;
    };
  };
}

export const saveConsultantStep1 = async (data: ConsultantStep1Data): Promise<ProfileResponse> => {
  const response = await api.put('/consultant-profiles/me/step-1', data);
  return response.data;
};

export const saveOrganizationStep1 = async (data: OrganizationStep1Data): Promise<ProfileResponse> => {
  const response = await api.put('/organization-profiles/me/step-1', data);
  return response.data;
};

// Get organization profile data
export const getOrganizationProfile = async (userId: number): Promise<OrganizationProfileDataResponse> => {
  const response = await api.get(`/organization-profiles/${userId}`);
  return response.data;
};

// Get current organization profile
export const getCurrentOrganizationProfile = async (): Promise<OrganizationProfileDataResponse> => {
  const response = await api.get('/organization-profiles/me');
  return response.data;
};

// Update organization profile
export const updateOrganizationProfile = async (data: Partial<OrganizationProfileData>): Promise<ProfileResponse> => {
  const response = await api.put('/organization-profiles/me', data);
  return response.data;
};

export interface UserProfile {
  id: number;
  email: string;
  role: 'consultant' | 'organization';
  first_name: string;
  last_name: string;
  phone_number?: string;
  profile_image?: string;
  is_active: boolean;
  onboarding_completed: boolean;
  onboarding_step: number;
  created_at: string;
}

export interface ConsultantProfileData {
  id: number;
  user_id: number;
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  street_address?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  time_zone?: string;
  languages?: any[];
  website?: string;
  avatar?: string;
  professional_title?: string;
  bio?: string;
  specialization?: string;
  designations?: any[];
  regNumbers?: any;
  hourly_rate?: number;
  consulting_mode?: string;
  pricing_structure?: string;
  expertise_areas?: string;
  skills?: any[];
  services?: any[];
  experience_years?: number;
  work_experience?: any;
  education?: any[];
  certifications?: any[];
  work_preferences?: any[];
  travel_preferences?: any[];
  availability?: any[];
  availability_status?: string;
  payment_preferences?: any[];
  location?: string;
  [key: string]: any;
}

export interface OrganizationProfileData {
  id: number;
  user_id: number;
  company_name?: string;
  company_size?: string;
  industry?: string;
  website?: string;
  description?: string;
  location?: string;
  founded_year?: number;
  headquarters?: string;
  company_type?: string;
  linkedin_url?: string;
  twitter_url?: string;
  logo_url?: string;
  contact_email?: string;
  contact_phone?: string;
  timezone?: string;
  business_hours?: string;
  company_values?: string;
  benefits?: string;
  service_areas?: string[];
  country?: string;
  state?: string;
  city?: string;
  street?: string;
  zip?: string;
  contacts?: any[];
  consulting_types?: string[];
  duration?: string;
  budget_type?: string;
  budget_value?: string;
  currency?: string;
  work_modes?: string[];
  expertise_level?: string;
  member_since?: string;
  projects_completed?: number;
  average_rating?: number;
  total_reviews?: number;
  created_at: string;
  updated_at: string;
  [key: string]: any;
}

export interface Portfolio {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  project_type?: string;
  client?: string;
  date_completed?: string;
  thumbnail_url?: string;
  project_url?: string;
  skills_used?: string[];
  created_at: string;
  updated_at: string;
}

export interface ProfileDataResponse {
  success: boolean;
  message?: string;
  data: {
    user: UserProfile;
    profile: ConsultantProfileData;
    portfolio?: Portfolio[];
  };
}

export interface OrganizationProfileDataResponse {
  success: boolean;
  message?: string;
  data: {
    profile: OrganizationProfileData;
  };
}

// Get current user profile data
export const getCurrentUserProfile = async (): Promise<ProfileDataResponse> => {
  const response = await api.get('/users/me/profile');
  return response.data;
};

// Get consultant profile data
export const getConsultantProfile = async (): Promise<ProfileDataResponse> => {
  const response = await api.get('/consultant-profiles/me/profile');
  return response.data;
};

// Get public consultant profile
export const getPublicConsultantProfile = async (userId: number): Promise<ProfileDataResponse> => {
  const response = await api.get(`/consultant-profiles/${userId}`);
  return response.data;
};

// Update consultant profile
export const updateConsultantProfile = async (data: Partial<ConsultantProfileData>): Promise<ProfileResponse> => {
  const response = await api.put('/consultant-profiles/me/profile', data);
  return response.data;
};

// Upload avatar
export const uploadAvatar = async (file: File): Promise<ProfileResponse> => {
  const formData = new FormData();
  formData.append('avatar', file);
  
  const response = await api.post('/consultant-profiles/me/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Remove avatar
export const removeAvatar = async (): Promise<ProfileResponse> => {
  const response = await api.delete('/consultant-profiles/me/avatar');
  return response.data;
};
