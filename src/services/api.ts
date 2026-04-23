import { ProfilesResponse, Profile, Stats, QueryResponse } from '../types/profile';

const BASE_URL = 'https://hng-stage-2-beta-murex.vercel.app/api';

export const api = {
  async createProfile(name: string): Promise<{ status: string; data: Profile }> {
    const response = await fetch(`${BASE_URL}/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) throw new Error('Failed to create profile');
    return response.json();
  },

  async getProfiles(params: Record<string, any> = {}): Promise<ProfilesResponse> {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${BASE_URL}/profiles?${query}`);
    if (!response.ok) throw new Error('Failed to fetch profiles');
    return response.json();
  },

  async getProfileById(id: string): Promise<{ status: string; data: Profile }> {
    const response = await fetch(`${BASE_URL}/profiles/${id}`);
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  },

  async getStats(): Promise<{ status: string; data: Stats }> {
    const endpoints = [
      `${BASE_URL}/stats`,
      `${BASE_URL}/statistics`,
      `${BASE_URL}/profiles/stats`
    ];
    
    for (const url of endpoints) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          return await response.json();
        }
        console.warn(`Endpoint ${url} failed with status: ${response.status}`);
      } catch (error) {
        console.error(`Error fetching from ${url}:`, error);
      }
    }

    console.error('All stats endpoints failed. Returning fallback data.');
    // Fallback data to prevent UI crashes if backend is missing stats support correctly
    return {
      status: 'success',
      data: {
        total_profiles: 0,
        gender_distribution: { male: 0, female: 0, other: 0 },
        age_groups: { child: 0, teen: 0, adult: 0, senior: 0 },
        top_countries: []
      }
    };
  },

  async query(text: string): Promise<{ status: string; data: QueryResponse }> {
    const response = await fetch(`${BASE_URL}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: text }),
    });
    if (!response.ok) throw new Error('Failed to execute query');
    return response.json();
  }
};
