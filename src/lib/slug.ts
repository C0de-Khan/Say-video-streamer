import slugify from "slugify";

export const generateSlug = (title: string): string => {
  const baseSlug = slugify(title, {
    lower: true,
    strict: true,
    locale: "vi",
  });

  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return `${baseSlug}-${uniqueSuffix}`;
};
