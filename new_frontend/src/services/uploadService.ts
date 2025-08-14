import api from './api';

export interface UploadedFile {
  filename: string;
  originalName: string;
  url: string;
  size: number;
  mimetype: string;
  userId: string | number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data?: UploadedFile | UploadedFile[] | {
    filename: string;
    url: string;
    userId: number;
  };
}

export const uploadProfilePhoto = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('avatar', file);

  const response = await api.post('/uploads/profile-photo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadOrganizationLogo = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('avatar', file);

  const response = await api.post('/uploads/organization-logo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadCertificateFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('files', file);

  const response = await api.post('/uploads/general', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadGeneralFiles = async (files: File[]): Promise<UploadResponse> => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('files', file);
  });

  const response = await api.post('/uploads/general', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const uploadDocuments = async (files: File[]): Promise<UploadResponse> => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('documents', file);
  });

  const response = await api.post('/uploads/documents', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const deleteUploadedFile = async (filename: string): Promise<UploadResponse> => {
  const response = await api.delete(`/uploads/file/${filename}`);
  return response.data;
};
