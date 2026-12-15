/**
 * Reference Sanity v3 Studio schemas for Bebe Treasure.
 * Copy these into your Sanity Studio project's `schemaTypes/` folder.
 */
export const productSchema = {
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    { name: "name", title: "Product Name", type: "string", validation: (Rule) => Rule.required() },
    { name: "slug", title: "Slug", type: "slug", options: { source: "name" }, validation: (Rule) => Rule.required() },
    { name: "price", title: "Sale Price (PKR)", type: "number", validation: (Rule) => Rule.required().positive() },
    { name: "was", title: "Original Price (PKR)", type: "number" },
    { name: "mainImage", title: "Main Image", type: "image", options: { hotspot: true } },
    { name: "images", title: "Gallery Images", type: "array", of: [{ type: "image", options: { hotspot: true } }] },
    {
      name: "cat",
      title: "Collection",
      type: "string",
      options: { list: [{ title: "Boys Collection", value: "boys" }, { title: "Girls Collection", value: "girls" }] },
      validation: (Rule) => Rule.required()
    },
    { name: "type", title: "Style", type: "string", options: { list: ["Denim", "Co-ord Sets", "Sportswear", "Dresses & Skirts", "Accessories"] } },
    { name: "age", title: "Default Age", type: "string", options: { list: ["0-1 years", "1-3 years", "2-4 years", "4-6 years"] } },
    { name: "ages", title: "Available Sizes / Ages", type: "array", of: [{ type: "string" }] },
    { name: "fabric", title: "Fabric & Material", type: "string" },
    { name: "description", title: "Description", type: "text" },
    { name: "inStock", title: "In Stock", type: "boolean", initialValue: true }
  ]
};

export const siteSettingsSchema = {
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    { name: "flashSaleTitle", title: "Flash Sale Heading", type: "string" },
    { name: "flashSaleSubtitle", title: "Flash Sale Subtitle", type: "text" },
    { name: "heroBanner", title: "Hero Banner", type: "image" }
  ]
};
