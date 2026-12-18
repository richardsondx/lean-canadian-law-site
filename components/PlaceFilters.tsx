"use client";
import { cities } from "@/lib/building.mjs";
import { parentOf } from "@/lib/city";
import { jurName } from "@/lib/i18n";
import { provinceCodes } from "@/lib/province-work";
import { useCivic } from "./Civic";
import { cityName } from "./Regions";
export function PlaceFilters({
  province,
  city,
  change,
}: {
  province: string;
  city: string;
  change: (p: string, c: string) => void;
}) {
  const { lang, live, tr } = useCivic();
  const options = Object.keys(cities).filter((c) => parentOf(c) === province);
  return (
    <>
      <label>
        Province
        <select
          aria-label="Province"
          value={province}
          onChange={(e) => change(e.target.value, "")}
        >
          <option value="">
            {tr("All provinces", "Toutes les provinces")}
          </option>
          {Object.keys(provinceCodes).map((slug) => (
            <option key={slug} value={slug}>
              {jurName(
                slug,
                live.jurisdictions.find((j) => j.slug === slug)?.name || slug,
                lang,
              )}
            </option>
          ))}
        </select>
      </label>
      {options.length > 0 && (
        <label>
          {tr("Municipality", "Municipalité")}
          <select
            value={city}
            aria-label={tr("Municipality", "Municipalité")}
            onChange={(e) => change(province, e.target.value)}
          >
            <option value="">
              {tr("Provincial laws", "Lois provinciales")}
            </option>
            {options.map((c) => (
              <option key={c} value={c}>
                {cityName(c)}
              </option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
