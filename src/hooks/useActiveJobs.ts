import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database';

// Helper type to make the code cleaner
type JobWithDetails = Database['public']['Tables']['job']['Row'] & {
  vehicle: {
    reg_number: string;
    make: string;
    model: string;
    customer: {
      name: string;
      phone: string;
    }
  }
};

export function useActiveJobs() {
  const [jobs, setJobs] = useState<JobWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJobs() {
      // Fetch jobs that are NOT completed or delivered
      // Note: TypeScript now knows 'status', 'reg_number', etc. exist!
      const { data, error } = await supabase
        .from('job')
        .select(`
          *,
          vehicle (
            reg_number,
            make,
            model,
            customer (
              name,
              phone
            )
          )
        `)
        .not('status', 'in', '("COMPLETED","DELIVERED")') 
        .order('scheduled_date', { ascending: true });

      if (error) {
        console.error('Error fetching jobs:', error);
      } else {
        // @ts-ignore: Supabase types for joined tables can be tricky, 
        // strictly speaking data is compatible but TS might complain about arrays vs single objects.
        setJobs(data as any); 
      }
      setLoading(false);
    }

    fetchJobs();
  }, []);

  return { jobs, loading };
}