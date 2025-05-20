'use server';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL = `select name as site_name,g.latitude, g.longitude,main.state,COALESCE(dccd.region, region_def.region::text) AS region FROM 
dwh.dim_cost_center_details main
LEFT JOIN dwh.dim_customer_regions dccd ON main.name_customer::text = dccd.customer_name AND main.state::bpchar = dccd.state_code
LEFT JOIN dwh.lut_metro_one_region region_def ON region_def.state::text = main.state::text
join dwh.dim_geo g on g.zip_code = main.zip_code
where level = '4'  and name_customer = $1`;

export interface MapData {
  site_name: string; // ISO 8601 date string, e.g., "2025-04-06"
  latitude: number;
  longitude: number;
  state: string;
  region: string;
}

export const getMapData = async (client: PoolClient, session: Session): Promise<MapData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const data = await client.query<MapData>(SQL, [customerName]);
  return data.rows;
};
