import type {MetadataRoute} from "next";
import {countries} from "@/lib/countries";
import {conflicts} from "@/lib/conflicts";
export default function sitemap():MetadataRoute.Sitemap{const base="https://openintelbrief.com";const paths=["/","/countries","/compare","/incidents","/archive","/advisories","/naval","/about","/alerts","/contact","/privacy","/methodology",...["geopolitical","military","iran-hormuz","russia-ukraine","energy","cyber","stability","economy"].map(t=>"/topics/"+t),...conflicts.filter(c=>c.href.startsWith("/conflicts")).map(c=>c.href),...countries.map(c=>"/countries/"+c.code.toLowerCase())];return paths.map(path=>({url:base+path,changeFrequency:path.startsWith("/countries/")?"daily":"weekly"}));}
