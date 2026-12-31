import type { Category, Product } from "@/types";

export const demoCategories: Category[] = [
  {
    id: "cat-1",
    name: "Fruits & Vegetables",
    slug: "fruits-vegetables",
    description: "Farm-fresh produce picked at peak ripeness.",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=1200&auto=format&fit=crop",
    productCount: 24,
  },
  {
    id: "cat-2",
    name: "Dairy & Eggs",
    slug: "dairy-eggs",
    description: "Milk, cheese, yogurt and farm eggs.",
    image:
      "https://images.unsplash.com/photo-1628088062854-d1870b4553da?q=80&w=1200&auto=format&fit=crop",
    productCount: 18,
  },
  {
    id: "cat-3",
    name: "Snacks & Beverages",
    slug: "snacks-beverages",
    description: "Tasty bites and refreshing drinks.",
    image:
      "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?q=80&w=1200&auto=format&fit=crop",
    productCount: 32,
  },
  {
    id: "cat-4",
    name: "Pantry Staples",
    slug: "pantry-staples",
    description: "Rice, oil, spices and everyday essentials.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1200&auto=format&fit=crop",
    productCount: 40,
  },
  {
    id: "cat-5",
    name: "Meat & Fish",
    slug: "meat-fish",
    description: "Fresh, carefully sourced protein.",
    image:
      "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?q=80&w=1200&auto=format&fit=crop",
    productCount: 15,
  },
  {
    id: "cat-6",
    name: "Bakery & Breakfast",
    slug: "bakery-breakfast",
    description: "Fresh bread, cereals and morning favorites.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop",
    productCount: 20,
  },
];

export const demoProducts: Product[] = [
  {
    id: "p-1",
    name: "Organic Hass Avocados",
    slug: "organic-hass-avocados",
    description:
      "Creamy, nutrient-rich organic avocados sourced from trusted farms. Perfect for salads, toast, and smoothies. Handpicked for ripeness and freshness.",
    price: 420,
    discountPrice: 360,
    unit: "2 pcs",
    stock: 45,
    images: [
      "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-1",
    category: demoCategories[0],
    isFeatured: true,
    rating: 4.8,
    reviewCount: 124,
    tags: ["organic", "fresh", "popular"],
  },
  {
    id: "p-2",
    name: "Fresh Strawberries",
    slug: "fresh-strawberries",
    description:
      "Sweet, juicy strawberries bursting with flavor. Great for desserts, breakfast bowls, or a healthy snack. Packed fresh daily.",
    price: 550,
    discountPrice: 480,
    unit: "500g",
    stock: 30,
    images: [
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-1",
    category: demoCategories[0],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 98,
    tags: ["fresh", "seasonal"],
  },
  {
    id: "p-3",
    name: "Farm Fresh Milk",
    slug: "farm-fresh-milk",
    description:
      "Pure, pasteurized farm milk rich in calcium and protein. Delivered fresh to preserve taste and nutrition for your family.",
    price: 95,
    unit: "1 liter",
    stock: 100,
    images: [
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-2",
    category: demoCategories[1],
    isFeatured: true,
    rating: 4.7,
    reviewCount: 210,
    tags: ["dairy", "daily"],
  },
  {
    id: "p-4",
    name: "Free Range Brown Eggs",
    slug: "free-range-brown-eggs",
    description:
      "Nutritious free-range brown eggs from healthy hens. A breakfast essential with rich taste and natural goodness.",
    price: 220,
    discountPrice: 195,
    unit: "12 pcs",
    stock: 60,
    images: [
      "https://images.unsplash.com/photo-1498654077810-12c21d4d6dc3?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-2",
    category: demoCategories[1],
    isFeatured: false,
    rating: 4.6,
    reviewCount: 76,
    tags: ["protein", "breakfast"],
  },
  {
    id: "p-5",
    name: "Premium Basmati Rice",
    slug: "premium-basmati-rice",
    description:
      "Long-grain aromatic basmati rice that cooks fluffy and fragrant. Ideal for biryani, pulao, and everyday meals.",
    price: 780,
    discountPrice: 699,
    unit: "5 kg",
    stock: 80,
    images: [
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-4",
    category: demoCategories[3],
    isFeatured: true,
    rating: 4.8,
    reviewCount: 156,
    tags: ["staple", "popular"],
  },
  {
    id: "p-6",
    name: "Cold Pressed Olive Oil",
    slug: "cold-pressed-olive-oil",
    description:
      "Extra virgin olive oil, cold pressed to preserve natural antioxidants and flavor. Perfect for cooking and dressings.",
    price: 1450,
    discountPrice: 1290,
    unit: "1 liter",
    stock: 35,
    images: [
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-4",
    category: demoCategories[3],
    isFeatured: true,
    rating: 4.9,
    reviewCount: 64,
    tags: ["healthy", "premium"],
  },
  {
    id: "p-7",
    name: "Fresh Atlantic Salmon",
    slug: "fresh-atlantic-salmon",
    description:
      "Premium salmon fillet, rich in omega-3 and protein. Freshly cut and cleaned, ready to cook for a healthy meal.",
    price: 1850,
    unit: "500g",
    stock: 20,
    images: [
      "https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-5",
    category: demoCategories[4],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 42,
    tags: ["protein", "fresh"],
  },
  {
    id: "p-8",
    name: "Artisan Sourdough Bread",
    slug: "artisan-sourdough-bread",
    description:
      "Freshly baked sourdough with a crispy crust and soft, airy interior. Made with natural fermentation for better flavor.",
    price: 280,
    discountPrice: 240,
    unit: "1 loaf",
    stock: 25,
    images: [
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-6",
    category: demoCategories[5],
    isFeatured: true,
    rating: 4.8,
    reviewCount: 89,
    tags: ["bakery", "fresh"],
  },
  {
    id: "p-9",
    name: "Organic Baby Spinach",
    slug: "organic-baby-spinach",
    description:
      "Tender organic baby spinach leaves, washed and ready to use. Packed with vitamins for salads, smoothies, and cooking.",
    price: 180,
    unit: "250g",
    stock: 40,
    images: [
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-1",
    category: demoCategories[0],
    isFeatured: false,
    rating: 4.5,
    reviewCount: 37,
    tags: ["organic", "healthy"],
  },
  {
    id: "p-10",
    name: "Greek Yogurt Natural",
    slug: "greek-yogurt-natural",
    description:
      "Thick and creamy natural Greek yogurt with high protein. A wholesome choice for breakfast and snacks.",
    price: 320,
    discountPrice: 290,
    unit: "500g",
    stock: 50,
    images: [
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-2",
    category: demoCategories[1],
    isFeatured: false,
    rating: 4.6,
    reviewCount: 53,
    tags: ["dairy", "healthy"],
  },
  {
    id: "p-11",
    name: "Roasted Mixed Nuts",
    slug: "roasted-mixed-nuts",
    description:
      "A crunchy blend of premium roasted nuts. Perfect for snacking, gifting, or adding to your favorite recipes.",
    price: 650,
    unit: "350g",
    stock: 55,
    images: [
      "https://images.unsplash.com/photo-1536816579748-4ecb3f03d72a?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-3",
    category: demoCategories[2],
    isFeatured: false,
    rating: 4.7,
    reviewCount: 71,
    tags: ["snack", "premium"],
  },
  {
    id: "p-12",
    name: "Fresh Orange Juice",
    slug: "fresh-orange-juice",
    description:
      "100% natural orange juice with no added sugar. Refreshing, vitamin-rich, and perfect for any time of day.",
    price: 260,
    discountPrice: 220,
    unit: "1 liter",
    stock: 70,
    images: [
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=1200&auto=format&fit=crop",
    ],
    categoryId: "cat-3",
    category: demoCategories[2],
    isFeatured: true,
    rating: 4.5,
    reviewCount: 44,
    tags: ["beverage", "fresh"],
  },
];

export function getDemoProductById(id: string) {
  return demoProducts.find((p) => p.id === id || p.slug === id) || null;
}

export function getDemoProductsByCategory(categorySlug: string) {
  return demoProducts.filter((p) => p.category?.slug === categorySlug || p.categoryId === categorySlug);
}
