import { envReader } from "@/lib/env-reader";

export const siteImages = {
  about: envReader.string("ABOUT_IMAGE_URL"),
} as const;
