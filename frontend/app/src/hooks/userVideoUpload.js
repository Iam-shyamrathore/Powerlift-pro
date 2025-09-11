import { useMutation } from 'react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

export const useVideoUpload = () => {
  return useMutation(
    async ({ liftId, videoFile, onProgress }) => {
      const formData = new FormData();
      formData.append('video', videoFile);
      
      const response = await axios.post(`/uploads/video/${liftId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
      });
      
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Video uploaded successfully!');
      },
      onError: (error) => {
        const message = error.response?.data?.error || 'Failed to upload video';
        toast.error(message);
      }
    }
  );
};