export type PlatformId = 'meta' | 'google' | 'tiktok' | 'linkedin';

export interface PlatformMacro {
  /** Exactly what goes in the URL, e.g. "{{campaign.name}}". */
  token: string;
  label: string;
  description: string;
}

export interface PlatformNote {
  severity: 'info' | 'warning';
  message: string;
}

export interface Platform {
  id: PlatformId;
  name: string;
  /**
   * Whether macros are typed directly into the URL. LinkedIn is the exception:
   * its dynamic values are configured in Campaign Manager as key to enum
   * mappings, so pasting a token into the URL does nothing.
   */
  inlineMacros: boolean;
  docsUrl: string;
  macros: PlatformMacro[];
  /** Recommended starting values for a link on this platform. */
  defaults: {
    source: string;
    medium: string;
    campaign?: string;
    term?: string;
    content?: string;
    id?: string;
  };
  notes: PlatformNote[];
}
