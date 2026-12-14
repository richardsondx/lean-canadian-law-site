import type { Metadata } from "next";
import pages from "@/data/previews-social.json";

export const SITE_URL = "https://law.nshipyard.com";
export const SITE_NAME = "Lean Canadian Law";
type Section = keyof typeof pages;

export function pageCopy(section: Section, lang: "en"|"fr"){
  const [label,desc]=pages[section][lang];
  return {title:label.includes(SITE_NAME)?label:label+" · "+SITE_NAME,desc};
}

export function sectionMeta(section: Section) {
  const {title,desc}=pageCopy(section,"en");
  return pageMeta(section==="home"?"/":"/"+section,title,desc);
}

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = new URL(path.replace(/\/?$/, "/"), SITE_URL).href;
  const key = path.split("/")[1];
  const section:Section = key==="a"?"contributors":key==="b"?"contribute":Object.hasOwn(pages,key)?key as Section:"home";
  const image = {
    url: SITE_URL+"/social/"+section+".png",
    width:1200,height:630,
    alt:SITE_NAME+" — "+pages[section].headline,
  };
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      type:"website",siteName:SITE_NAME,title,description,url,images:[image]
    },
    twitter: {
      card:"summary_large_image",title,description,images:[image]
    },
  };
}
