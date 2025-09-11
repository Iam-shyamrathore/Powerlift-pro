import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * A custom hook to fetch rankings from the API.
 * @param {object} filters - The filters to apply (liftType, weightClass).
 * @param {object} options - Options to pass to the underlying useQuery hook (e.g., { enabled: false }).
 */
export const useRankings = (filters, options = {}) => {
  const { liftType, weightClass } = filters;
  const queryKey = ['rankings', liftType, weightClass];

  return useQuery({
    queryKey,
    queryFn: async () => {
        // Construct query parameters, only including them if they have a value.
        const params = new URLSearchParams();
        if (liftType) params.append('liftType', liftType);
        if (weightClass && weightClass !== 'all') params.append('weightClass', weightClass);
        
        const response = await axios.get(`/api/rankings?${params.toString()}`);
        return response.data;
    },
    ...options, // Pass any additional options (like `enabled`) to useQuery.
  });
};

