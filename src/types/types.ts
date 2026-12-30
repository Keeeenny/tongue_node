import { InteractionFields, InteractionType, StatsFields, UserFields } from './enums';

export type InteractionParam = Id | string | InteractionType | null;
// export type Id = typeof NaN | number;
export type Id = number;
export type patchUserParams = Partial<Record<UserFields, string | number>>;
export type queryParams = Partial<Record<StatsFields, unknown>>;
export type verifiedParams = Partial<Record<StatsFields, string>>;
export type intCreateParams = Partial<Record<InteractionFields, string | number | InteractionType | null>>
