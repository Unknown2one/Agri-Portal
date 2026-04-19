import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export interface Log {
  id: string;
  farm_id: string;
  user_id: string;
  type: 'manual' | 'iot';
  category: 'soil' | 'crop' | 'weather';
  data: any;
  created_at: string;
}

export const useRealtimeLogs = () => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInitialLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setLogs(data as Log[]);
      }
    } catch (e) {
      console.error('Initial fetch failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialLogs();

    const channel = supabase
      .channel('public:logs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'logs' },
        (payload) => {
          setLogs((prev) => [payload.new as Log, ...prev].slice(0, 10));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getLatestStats = () => {
    // Strictly find the latest log for each category to avoid mock data leaks
    const latestSoil = logs.find(l => l.category === 'soil');
    const latestWeather = logs.find(l => l.category === 'weather');

    return {
      moisture: latestSoil?.data?.moisture || '--',
      temp: latestWeather?.data?.temp || '--',
      humidity: latestWeather?.data?.humidity || '--',
      lastUpdated: logs[0]?.created_at || null
    };
  };

  return { logs, loading, stats: getLatestStats() };
};
