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
    { name: "price", title: "Price (PKR)", type: "number", validation: (Rule) => Rule.required().positive() },
    { name: "discountPercent", title: "Discount (%)", type: "number", description: "Optional discount percentage (0-99). Automatically calculates sale price & -X% badge.", validation: (Rule) => Rule.min(0).max(99) },
    { name: "was", title: "Original Price (PKR, optional)", type: "number", description: "Optional override if not using Discount %" },
    { name: "stock", title: "Stock Quantity", type: "number", initialValue: 10, description: "Set to 0 to automatically mark as Sold Out", validation: (Rule) => Rule.min(0).integer() },
    { name: "soldOut", title: "Sold Out", type: "boolean", initialValue: false, description: "Toggle ON to mark product as Sold Out" },
    { name: "mainImage", title: "Main Image", type: "image", options: { hotspot: true } },
    { name: "images", title: "Gallery Images", type: "array", of: [{ type: "image", options: { hotspot: true } }] },
    {
      name: "cat",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Boys Apparel", value: "boys" },
          { title: "Girls Apparel", value: "girls" },
          { title: "Infant", value: "infant" },
          { title: "Accessories", value: "accessories" },
          { title: "Gift Sets", value: "gift-sets" },
          { title: "New Arrival", value: "new-arrival" },
          { title: "Winter Collection", value: "winter-collection" }
        ]
      },
      validation: (Rule) => Rule.required()
    },
    {
      name: "type",
      title: "Subcategory / Style",
      type: "string",
      options: {
        list: [
          "Bottoms",
          "Cord Sets",
          "Frocks",
          "Jacket & Sweatshirt",
          "Rompers",
          "Sets & Suits",
          "Suit & Sets",
          "T-shirts",
          "Tops",
          "Undergarments",
          "Accessories",
          "Gift Sets"
        ]
      }
    },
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
