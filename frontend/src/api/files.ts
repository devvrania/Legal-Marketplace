import { api } from './api-client';

export const getFileDownloadUrl = async (fileId: string) => {
  const response = await api.get(`/files/${fileId}/download-url`);
  return response.data as { url: string; mimeType: string; originalName: string };
};


