export interface SurveyCategory {
  id: string;
  name: string;
  createdAt: number;
}

export interface ProfileLink {
  id: string;
  name: string;
  url: string;
}

export interface SurveyItem {
  id: string;
  categoryId: string;
  name: string;
  contact?: string;
  locationName?: string;
  locationLink?: string;
  profileLink?: string; // Keep for backward compatibility
  profileLinks?: ProfileLink[]; // New: multiple profile links
  price?: string;
  note?: string;
  images?: string[];
  createdAt: number;
}
