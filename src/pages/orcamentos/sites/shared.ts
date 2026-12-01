import type { BrandKitDraft } from "../../../types/orcamentos";

/** Larguras da prévia por aparelho. */
export const DEVICE_W = { desktop: "100%", tablet: "820px", mobile: "390px" } as const;
export type Device = keyof typeof DEVICE_W;

export const emptyKit = (): BrandKitDraft => ({
  name: "",
  clientId: null,
  colors: {},
  fonts: {},
  logo: "",
  business: "",
  whatsapp: "",
  notes: "",
  source: "",
});
