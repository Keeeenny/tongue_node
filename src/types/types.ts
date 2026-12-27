import { InteractionType, StatsFields } from './enums';

export type InteractionParam = Id | string | InteractionType | null;
// export type Id = typeof NaN | number;
export type Id = number;

export type queryParams = Partial<Record<StatsFields, unknown>>;
export type verifiedParams = Partial<Record<StatsFields, string>>;
