export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  id?: string;
  term?: string;
  content?: string;
}

export interface UtmFormData {
  baseUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmId?: string;
  utmTerm?: string;
  utmContent?: string;
  label?: string;
}

export interface GeneratedUrl {
  baseUrl: string;
  params: UtmParams;
  fullUrl: string;
}

export interface BulkRow {
  id: string;
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  utmId?: string;
  term?: string;
  content?: string;
}

export interface PresetFormData {
  name: string;
  description?: string;
  defaultSource?: string;
  defaultMedium?: string;
  defaultCampaign?: string;
  defaultId?: string;
  defaultTerm?: string;
  defaultContent?: string;
  autoLowercase?: boolean;
}
