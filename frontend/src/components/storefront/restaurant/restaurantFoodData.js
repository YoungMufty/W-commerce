// Curated menu & category configuration inspired by RESHT culinary craft
export const RESTAURANT_CATEGORIES = [
  {
    id: 'all',
    name: 'All Dishes',
    icon: '✦',
    count: 24,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80',
    description: 'Every handcrafted recipe on our menu'
  },
  {
    id: 'pizza',
    name: 'Artisan Pizza',
    icon: '🍕',
    count: 6,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80',
    description: '48-hr slow fermented dough, wood-fired to blistered perfection'
  },
  {
    id: 'pasta',
    name: 'Handcrafted Pasta',
    icon: '🍝',
    count: 5,
    image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?auto=format&fit=crop&w=300&q=80',
    description: 'Freshly extruded bronze-die pasta with rich slow-cooked sauces'
  },
  {
    id: 'burgers',
    name: 'Gourmet Burgers',
    icon: '🍔',
    count: 5,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80',
    description: 'Smash Angus beef patties on butter-toasted brioche buns'
  },
  {
    id: 'chicken',
    name: 'Crispy Chicken',
    icon: '🍗',
    count: 4,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=300&q=80',
    description: 'Buttermilk soaked & double fried with house glaze'
  },
  {
    id: 'salads',
    name: 'Fresh Salads',
    icon: '🥗',
    count: 4,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80',
    description: 'Farm-picked greens, burrata, candied nuts & aged vinaigrettes'
  },
  {
    id: 'desserts',
    name: 'Dolci & Desserts',
    icon: '🍨',
    count: 4,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80',
    description: 'Indulgent sweet creations made fresh by our pastry team'
  }
];

export const SIGNATURE_DISHES = [
  {
    id: 'resht-pz1',
    title: 'Bufala Margherita Supreme',
    category: 'pizza',
    price: 8500,
    rating: 4.9,
    reviewsCount: 142,
    badge: "Chef's Signature",
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
    description: 'San Marzano D.O.P. tomato sauce, fresh buffalo mozzarella, fragrant wild basil, and Cold-pressed Sicilian extra virgin olive oil.',
    ingredients: ['San Marzano Tomatoes', 'Fresh Buffalo Mozzarella', 'Wild Basil', 'Sicilian EVOO', 'Sea Salt'],
    calories: '680 kcal',
    prepTime: '15-20 mins',
    dietary: ['Vegetarian', 'Nut Free']
  },
  {
    id: 'resht-pz2',
    title: 'Truffle & Forest Mushroom Pizza',
    category: 'pizza',
    price: 11500,
    rating: 5.0,
    reviewsCount: 98,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80',
    description: 'Rich white garlic cream, roasted wild porcini and cremini mushrooms, black truffle carpaccio, and aged Parmigiano Reggiano.',
    ingredients: ['Black Truffle Purée', 'Porcini Mushrooms', 'Fior di Latte', 'Thyme', 'Parmigiano 24 Mo.'],
    calories: '740 kcal',
    prepTime: '18 mins',
    dietary: ['Vegetarian']
  },
  {
    id: 'resht-pz3',
    title: 'Spicy Diavola & Nduja',
    category: 'pizza',
    price: 9800,
    rating: 4.8,
    reviewsCount: 116,
    badge: 'Spicy',
    image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=800&q=80',
    description: 'Artisanal Calabrian soppressata, spicy nduja dollops, red chili honey drizzle, and charred peppers on wood-fired crust.',
    ingredients: ['Calabrian Salame', 'Nduja', 'San Marzano Sauce', 'Hot Honey', 'Smoked Scamorza'],
    calories: '810 kcal',
    prepTime: '15 mins',
    dietary: ['Meat Lover']
  },
  {
    id: 'resht-ps1',
    title: 'Black Truffle Tagliolini',
    category: 'pasta',
    price: 12500,
    rating: 5.0,
    reviewsCount: 185,
    badge: 'Award Winner',
    image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?auto=format&fit=crop&w=800&q=80',
    description: 'Silky fresh 30-egg-yolk pasta ribbons tossed with Normandy cultured butter, cracked tellicherry pepper, and freshly shaved black winter truffles.',
    ingredients: ['Egg Tagliolini', 'Cultured Butter', 'Winter Truffles', 'Parmigiano-Reggiano', 'Black Pepper'],
    calories: '620 kcal',
    prepTime: '12 mins',
    dietary: ['Vegetarian']
  },
  {
    id: 'resht-ps2',
    title: 'Slow-Braised Short Rib Rigatoni',
    category: 'pasta',
    price: 11000,
    rating: 4.9,
    reviewsCount: 134,
    badge: "Chef's Special",
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    description: 'Eight-hour braised beef short rib ragù infused with Chianti wine, rosemary, and finished with whipped ricotta cheese.',
    ingredients: ['Bronze-Die Rigatoni', 'Braised Short Rib', 'Chianti Reduction', 'Whipped Ricotta', 'Rosemary'],
    calories: '790 kcal',
    prepTime: '15 mins',
    dietary: ['High Protein']
  },
  {
    id: 'resht-bg1',
    title: 'The Double Wagyu Smash Burger',
    category: 'burgers',
    price: 9500,
    rating: 4.9,
    reviewsCount: 210,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Two 100g Australian Wagyu beef patties with crispy lacy edges, melted aged cheddar, secret smoky umami sauce, and house pickles on brioche.',
    ingredients: ['Double Wagyu Patties', 'Cave-Aged Cheddar', 'Smoky Aioli', 'Dill Pickles', 'Glazed Brioche Bun'],
    calories: '880 kcal',
    prepTime: '12-15 mins',
    dietary: ['Meat Lover']
  },
  {
    id: 'resht-bg2',
    title: 'Truffle & Brie Gourmet Burger',
    category: 'burgers',
    price: 10500,
    rating: 4.8,
    reviewsCount: 89,
    badge: 'Gourmet',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
    description: 'Thick Angus beef patty topped with warm French Brie, caramelized balsamic onions, arugula, and truffle mayo on toasted brioche.',
    ingredients: ['Prime Angus Beef', 'French Brie', 'Caramelized Onions', 'Truffle Mayo', 'Wild Arugula'],
    calories: '860 kcal',
    prepTime: '15 mins',
    dietary: ['Chef Special']
  },
  {
    id: 'resht-ck1',
    title: 'Korean Honey Butter Crispy Chicken',
    category: 'chicken',
    price: 8500,
    rating: 4.9,
    reviewsCount: 164,
    badge: 'Crispy',
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    description: 'Double-fried boneless crispy chicken bites tossed in rich honey butter garlic glaze, toasted sesame seeds, and scallions.',
    ingredients: ['Boneless Chicken Thighs', 'Pure Acacia Honey', 'Browned Butter', 'Garlic Crunch', 'Sesame'],
    calories: '710 kcal',
    prepTime: '15 mins',
    dietary: ['Popular']
  },
  {
    id: 'resht-ck2',
    title: 'Peri-Peri Flame Grilled Half Chicken',
    category: 'chicken',
    price: 9000,
    rating: 4.8,
    reviewsCount: 102,
    badge: 'Spicy',
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: '24-hour citrus & bird-eye chili marinated chicken grilled over open flame with charred lemon and smoked herb glaze.',
    ingredients: ['Free-Range Chicken', 'African Bird-Eye Chili', 'Garlic Lemon Marinade', 'Smoked Paprika'],
    calories: '650 kcal',
    prepTime: '20 mins',
    dietary: ['Gluten Free', 'High Protein']
  },
  {
    id: 'resht-sl1',
    title: 'Pugliese Burrata & Heirloom Salad',
    category: 'salads',
    price: 7800,
    rating: 4.9,
    reviewsCount: 78,
    badge: 'Fresh Daily',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    description: 'Creamy artisanal burrata ball, colorful heirloom cherry tomatoes, cold-pressed basil oil, aged Modena balsamic pearls, and grilled sourdough.',
    ingredients: ['Fresh Burrata', 'Heirloom Tomatoes', 'Modena Balsamic', 'Fresh Basil Pesto', 'Pine Nuts'],
    calories: '480 kcal',
    prepTime: '10 mins',
    dietary: ['Vegetarian', 'Healthy Choice']
  },
  {
    id: 'resht-ds1',
    title: 'Classic Mascarpone Tiramisù',
    category: 'desserts',
    price: 5500,
    rating: 5.0,
    reviewsCount: 195,
    badge: 'House Favorite',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    description: 'Savoiardi ladyfingers soaked in dark roasted espresso and Kahlúa, layered with whipped Italian mascarpone cream and dusted with Valrhona cocoa.',
    ingredients: ['Espresso', 'Italian Mascarpone', 'Savoiardi Biscuits', 'Valrhona Cocoa Powder', 'Organic Eggs'],
    calories: '450 kcal',
    prepTime: '5 mins',
    dietary: ['Vegetarian']
  },
  {
    id: 'resht-ds2',
    title: 'Molten Belgian Chocolate Lava Cake',
    category: 'desserts',
    price: 6000,
    rating: 4.9,
    reviewsCount: 140,
    badge: 'Warm & Gooey',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    description: 'Baked to order warm Callebaut 70% dark chocolate cake with a molten oozing center, served with Madagascan vanilla bean gelato.',
    ingredients: ['Callebaut Dark Chocolate', 'Madagascan Vanilla Gelato', 'Sea Salt Flakes', 'Pure Butter'],
    calories: '540 kcal',
    prepTime: '12 mins',
    dietary: ['Vegetarian']
  }
];

export const RESTAURANT_TESTIMONIALS = [
  {
    id: 'rev-1',
    name: 'Adaeze Okafor',
    role: 'Food Blogger & Critic',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    dish: 'Black Truffle Tagliolini',
    comment: 'Without question the best handmade pasta in Lagos. The truffle aroma when the dish arrives is unforgettable, and the texture is perfection!'
  },
  {
    id: 'rev-2',
    name: 'Michael Danjuma',
    role: 'Regular Diner',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    dish: 'The Double Wagyu Smash',
    comment: 'We order on WhatsApp every Friday night. Fast delivery, always piping hot, and the Wagyu smash burger is genuinely Michelin caliber.'
  },
  {
    id: 'rev-3',
    name: 'Chioma Ekwueme',
    role: 'Event Host',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    dish: 'Bufala Margherita Supreme',
    comment: 'The crust blister and fermented tang is unmatched. Feels like a cozy trattoria in Naples transported straight to Victoria Island.'
  }
];

export const RESTAURANT_STATS = [
  { label: 'Years of Craft', value: '12+' },
  { label: 'Happy Diners', value: '25,000+' },
  { label: 'Signature Dishes', value: '45+' },
  { label: 'Average Rating', value: '4.9 ★' }
];

// Helper to seamlessly harmonize store inventory with signature dishes
export function getCombinedFoodCatalog(storeProducts = []) {
  if (!storeProducts || storeProducts.length === 0) {
    return SIGNATURE_DISHES;
  }
  
  // Format existing store products into the same rich food card shape
  const adaptedStoreProducts = storeProducts.map(p => {
    let cat = 'all';
    const cLower = (p.category || '').toLowerCase();
    if (cLower.includes('pizza')) cat = 'pizza';
    else if (cLower.includes('pasta')) cat = 'pasta';
    else if (cLower.includes('burger')) cat = 'burgers';
    else if (cLower.includes('chicken')) cat = 'chicken';
    else if (cLower.includes('salad')) cat = 'salads';
    else if (cLower.includes('dessert') || cLower.includes('cake') || cLower.includes('sweet')) cat = 'desserts';
    else cat = 'pizza'; // default pleasant grouping

    return {
      id: p.id || p._id || `food-${Math.random()}`,
      title: p.title || p.name || 'Gourmet Selection',
      category: cat,
      price: Number(p.price) || 5000,
      rating: p.rating || 4.9,
      reviewsCount: p.reviewCount || 48,
      badge: p.badge || (p.inStock ? 'Available' : 'Sold Out'),
      image: (p.images && p.images[0] && p.images[0].url) || p.image || p.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      description: p.description || 'Artisanal dish prepared with fresh seasonal ingredients and master culinary techniques.',
      ingredients: p.ingredients || ['Fresh Ingredients', 'Olive Oil', 'Sea Salt', 'Artisanal Seasoning'],
      calories: p.calories || '580 kcal',
      prepTime: p.prepTime || '15-20 mins',
      dietary: p.dietary || ['Freshly Made'],
      inStock: p.inStock !== false,
      isStoreProduct: true,
      originalProduct: p
    };
  });

  // If real store products exist, return only adapted store products (never inject fake dishes)
  if (adaptedStoreProducts.length > 0) {
    return adaptedStoreProducts;
  }

  // Only use SIGNATURE_DISHES if the store catalog is completely empty (e.g. preview mode)
  return SIGNATURE_DISHES;
}

// Dynamically derive category tabs & counts from the active food catalog
export function deriveRestaurantCategories(catalog = []) {
  const items = Array.isArray(catalog) ? catalog : [];
  if (items.length === 0) return RESTAURANT_CATEGORIES;

  const counts = new Map();
  const sampleImage = new Map();
  for (const item of items) {
    const id = String(item?.category || 'all').toLowerCase().trim() || 'all';
    counts.set(id, (counts.get(id) || 0) + 1);
    if (!sampleImage.has(id) && item?.image) {
      sampleImage.set(id, item.image);
    }
  }

  const baseAll = {
    ...RESTAURANT_CATEGORIES[0],
    count: items.length,
    image: items[0]?.image || RESTAURANT_CATEGORIES[0].image,
  };

  const derived = [baseAll];
  const seen = new Set(['all']);

  for (const preset of RESTAURANT_CATEGORIES.slice(1)) {
    const c = counts.get(preset.id) || 0;
    if (c > 0) {
      seen.add(preset.id);
      derived.push({
        ...preset,
        count: c,
        image: sampleImage.get(preset.id) || preset.image,
      });
    }
  }

  for (const [id, count] of counts.entries()) {
    if (seen.has(id)) continue;
    const label = id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
    derived.push({
      id,
      name: label,
      icon: '🍽️',
      count,
      image: sampleImage.get(id) || RESTAURANT_CATEGORIES[0].image,
      description: `Freshly prepared ${label.toLowerCase()} selections`,
    });
  }

  return derived;
}
