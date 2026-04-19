import Dexie, { type Table } from 'dexie';

export interface DataLog {
  id?: number;
  supabase_id?: string;
  farm_id: string;
  user_id: string;
  type: 'manual' | 'iot';
  category: 'soil' | 'crop' | 'weather';
  data: any;
  created_at: string;
  synced: boolean;
}

export interface Farm {
  id: string;
  owner_id: string;
  name: string;
  location_lat: number;
  location_lng: number;
  area: number;
}

export class AgriPortalDB extends Dexie {
  logs!: Table<DataLog>;
  farms!: Table<Farm>;

  constructor() {
    super('AgriPortalDB');
    this.version(1).stores({
      logs: '++id, farm_id, user_id, type, category, created_at, synced, supabase_id',
      farms: 'id, owner_id, name'
    });
  }
}

export const db = new AgriPortalDB();
