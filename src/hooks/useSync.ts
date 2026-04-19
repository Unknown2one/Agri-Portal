import { db } from '../services/db';
import { supabase } from '../services/supabase';
import { useEffect } from 'react';

export const useSync = () => {
  useEffect(() => {
    const handleOnline = async () => {
      console.log('Online, starting sync...');
      const unsynced = await db.logs.where('synced').equals(0).toArray(); // dexie boolean storage is tricky, usually 0/1 or false/true
      
      for (const log of unsynced) {
        try {
          const { data, error } = await supabase
            .from('logs')
            .insert({
              farm_id: log.farm_id,
              user_id: log.user_id,
              type: log.type,
              category: log.category,
              data: log.data,
              created_at: log.created_at
            })
            .select()
            .single();

          if (!error && data) {
            await db.logs.update(log.id!, { 
              synced: true,
              supabase_id: data.id 
            });
          }
        } catch (e) {
          console.error('Sync failed for log', log.id, e);
        }
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  return { isOnline: navigator.onLine };
};
