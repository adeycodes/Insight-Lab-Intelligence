export interface Profile {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'non-binary';
  gender_probability: number;
  sample_size: number;
  age: number;
  age_group: 'child' | 'teen' | 'adult' | 'senior';
  country_id: string;
  country_name: string;
  country_probability: number;
  data_quality_score: number;
  created_at: string;
  last_updated: string;
}

export interface Stats {
  total_profiles: number;
  gender_distribution: {
    male: number;
    female: number;
    other: number;
  };
  age_groups: {
    child: number;
    teen: number;
    adult: number;
    senior: number;
  };
  top_countries: Array<{
    country_id: string;
    count: number;
  }>;
}

export interface QueryResponse {
  query: string;
  interpretation: {
    intent: string;
    filters: Record<string, any>;
  };
  results: {
    count: number;
    profiles: Profile[];
  };
}

export interface ProfilesResponse {
  status: string;
  data: {
    profiles: Profile[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}
