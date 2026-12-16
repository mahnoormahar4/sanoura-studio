export const formatPrice = (n) => `Rs. ${Number(n).toLocaleString("en-PK")}`;

export const averageRating = (reviews = []) =>
  reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

export const firstImage = (images = []) =>
  [...images].sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url || null;