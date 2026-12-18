import { cities } from "./building.mjs";
export const parentOf = (city: string) => cities[city as keyof typeof cities];
export const cityPath = (city: string) =>
  "/jurisdictions/" + parentOf(city) + "/" + city + "/";
export const libraryPath = (province: string, city?: string) =>
  "/library/provincial/?jur=" + province + (city ? "&city=" + city : "");
