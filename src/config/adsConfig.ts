export type AdSlotId =
  | 'site-top'
  | 'homepage-mid'
  | 'directory-top'
  | 'tool-top'
  | 'tool-sidebar'
  | 'tool-bottom';

export interface AdSlotDefinition {
  id: AdSlotId;
  label: string;
  zoneId: string;
  format: 'leaderboard' | 'rectangle' | 'responsive';
  minHeightPx: number;
}

export interface AdsConfiguration {
  enabled: boolean;
  providerName: 'HilltopAds';
  scriptSrc: string;
  slots: Record<AdSlotId, AdSlotDefinition>;
}

const HILLTOP_TOP_SCRIPT_SRC =
  '//agonizingenthusiasm.com/b/XwVLsHd.GFl/0WY-W/cy/neSmA9/uOZEU/lekgPcTzcX3iMtzVc/0ANsDZEwtRNlz/cxz_NtzxQZ0wNpQD';

export const adsConfig: AdsConfiguration = {
  enabled: true,
  providerName: 'HilltopAds',
  scriptSrc: HILLTOP_TOP_SCRIPT_SRC,
  slots: {
    'site-top': {
      id: 'site-top',
      label: 'Advertisement',
      zoneId:
        'b/XwVLsHd.GFl/0WY-W/cy/neSmA9/uOZEU/lekgPcTzcX3iMtzVc/0ANsDZEwtRNlz/cxz_NtzxQZ0wNpQD',
      format: 'leaderboard',
      minHeightPx: 90,
    },
    'homepage-mid': {
      id: 'homepage-mid',
      label: 'Sponsored',
      zoneId: '',
      format: 'leaderboard',
      minHeightPx: 90,
    },
    'directory-top': {
      id: 'directory-top',
      label: 'Sponsored',
      zoneId: '',
      format: 'leaderboard',
      minHeightPx: 90,
    },
    'tool-top': {
      id: 'tool-top',
      label: 'Sponsored',
      zoneId: '',
      format: 'leaderboard',
      minHeightPx: 90,
    },
    'tool-sidebar': {
      id: 'tool-sidebar',
      label: 'Sponsored',
      zoneId: '',
      format: 'rectangle',
      minHeightPx: 250,
    },
    'tool-bottom': {
      id: 'tool-bottom',
      label: 'Sponsored',
      zoneId: '',
      format: 'responsive',
      minHeightPx: 90,
    },
  },
};
