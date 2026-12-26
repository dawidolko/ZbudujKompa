/* UnavailableReason: Why a part has no price. - `discontinued`: a shop marks it as withdrawn from sale. -
   `no-offer`: no credible new offer was found in Polish shops.
   manual: Set when the automated refresh must leave this record alone. */
import type { PriceTier } from './types.ts';

export type PriceSource = { label: string; url: string };

export type UnavailableReason = 'discontinued' | 'no-offer';

type PriceRecordBase = {
  checkedAt: string;
  tier?: PriceTier;
  sources: PriceSource[];
  note?: string;
  manual?: boolean;
};

export type PriceRecord = PriceRecordBase &
  (
    | { min: number; max: number; reason?: undefined }
    | {
        min: null;
        max: null;
        reason: UnavailableReason;
      }
  );
