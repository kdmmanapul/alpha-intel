export interface LiveEventRow {
  id: string;
  title: string;
  description: string;
  location: string;
  event_url: string;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export function mapLiveEventRow(row: LiveEventRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    eventUrl: row.event_url,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
