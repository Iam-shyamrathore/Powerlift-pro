import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

// Fetches all lifts for the logged-in user
export const useLifts = () => {
  return useQuery({
    queryKey: ['lifts'],
    queryFn: async () => {
      const response = await axios.get('/api/lifts');
      return response.data;
    },
  });
};

// Creates a new lift
export const useCreateLift = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (liftData) => {
      const response = await axios.post('/api/lifts', liftData);
      return response.data;
    },
    onSuccess: () => {
      // When a new lift is created, refetch lifts and rankings
      queryClient.invalidateQueries({ queryKey: ['lifts'] });
      queryClient.invalidateQueries({ queryKey: ['rankings'] });
      toast.success('Lift logged successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.error || 'Failed to log lift';
      toast.error(message);
    }
  });
};

// Updates an existing lift
export const useUpdateLift = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...liftData }) => {
      const response = await axios.put(`/api/lifts/${id}`, liftData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lifts'] });
      queryClient.invalidateQueries({ queryKey: ['rankings'] });
      toast.success('Lift updated successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.error || 'Failed to update lift';
      toast.error(message);
    }
  });
};

// Deletes a lift
export const useDeleteLift = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (liftId) => {
      await axios.delete(`/api/lifts/${liftId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lifts'] });
      queryClient.invalidateQueries({ queryKey: ['rankings'] });
      toast.success('Lift deleted successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.error || 'Failed to delete lift';
      toast.error(message);
    }
  });
};

