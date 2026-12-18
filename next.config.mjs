/** @type {import('next').NextConfig} */
const nextConfig = { output: 'export', trailingSlash: true, images: { unoptimized: true } };
export default async function config(phase) {
  if (phase === "phase-production-build") {
    const { verifyProductionGuides } = await import("./scripts/verify-meaning-reviews.mjs");
    await verifyProductionGuides();
  }
  return nextConfig;
}
