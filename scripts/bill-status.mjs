import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
export const source = "https://www.parl.ca/legisinfo/en/bill/45-1/c-22/json";
export function classify(records) {
  const b = records?.[0];
  if (
    b?.Id !== 13957880 ||
    b.NumberCode !== "C-22" ||
    typeof b.ReceivedRoyalAssent !== "boolean" ||
    !b.LatestBillEventDateTime
  )
    throw Error("Unknown LEGISinfo record");
  if (b.ReceivedRoyalAssent || b.ReceivedRoyalAssentDateTime) return "assented";
  return b.StatusId === 356 &&
    b.LatestBillEventDateTime === "2026-12-14T18:00:00" &&
    b.LatestBillEventEventTypeId === 60141
    ? "snapshot"
    : "changed";
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  let state = "unknown";
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(6500) });
    if (!response.ok) throw Error(String(response.status));
    state = classify(await response.json());
  } catch (e) {
    console.warn("Bill check unavailable", e.message);
  }
  const data = {
    state,
    checked: new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Toronto",
    }),
  };
  await writeFile(
    new URL("../public/bills/status.json", import.meta.url),
    JSON.stringify(data) + "\n",
  );
  console.log("C-22", data);
  if (state !== "snapshot")
    console.warn(
      "Review C-22 sources, assent print and commencement before updating the examples.",
    );
}
