export type MenuItem = {
  name: string;
  /** Keep prices exactly as printed, rupee sign included. */
  price: string;
  /** Short ingredient and preparation note revealed when expanded. */
  description: string;
  /** Renders a small "+" qualifier before the price. */
  addOn?: boolean;
};

export type MenuSection = {
  id: string;
  title: string;
  items: MenuItem[];
};

/**
 * The single source of truth for the menu.
 * Every item and price below is transcribed from the café's updated printed
 * AC room menu poster. Prices are in Indian rupees.
 */
export const menuSections: MenuSection[] = [
  {
    id: 'crispy-cravings',
    title: 'Crispy Cravings',
    items: [
      {
        name: 'Chicken Pop Bites (12 Pcs)',
        price: '₹110',
        description: 'Bite-sized marinated chicken pieces coated in spiced batter and fried crisp until golden.',
      },
      {
        name: 'Chicken Nuggets (6 Pcs)',
        price: '₹120',
        description: 'Seasoned minced chicken shaped into tender nuggets, breaded lightly, and fried to a crisp golden crunch.',
      },
      {
        name: 'Chicken Cutlet (2 Pcs)',
        price: '₹140',
        description: 'Spiced chicken fillets dipped in egg and fine breadcrumbs, then pan-fried crisp on the outside.',
      },
      {
        name: 'Chicken Fingers (6 Pcs)',
        price: '₹120',
        description: 'Herb-marinated chicken breast strips coated in crunchy golden breadcrumbs and deep-fried until tender inside.',
      },
      {
        name: 'Chicken Cheese Balls (6 Pcs)',
        price: '₹120',
        description: 'Crispy breadcrumb-crusted balls of spiced minced chicken folded around a warm melted cheese centre.',
      },
      {
        name: 'Classic Bengali Fish Fry',
        price: '₹90',
        description: 'Tender fish fillet marinated in Bengali mustard, green chilli, and coriander, breaded and fried crisp.',
      },
      {
        name: 'Golden Veg Cutlet (2 Pcs)',
        price: '₹100',
        description: 'Spiced mashed potato, beetroot, and green peas shaped into patties, crumbed, and fried golden.',
      },
    ],
  },
  {
    id: 'burgers',
    title: 'Burgers',
    items: [
      {
        name: 'Classic Veg Burger',
        price: '₹100',
        description: 'Crispy spiced vegetable patty layered with fresh lettuce, sliced tomato, and creamy mayo in a toasted bun.',
      },
      {
        name: 'Chicken Burger',
        price: '₹120',
        description: 'Crispy fried chicken fillet topped with crunchy lettuce, tomato, and house mayo inside a soft toasted bun.',
      },
      {
        name: 'Double Cheese Chicken Burger',
        price: '₹150',
        description: 'Crisp chicken patty stacked with double melted cheese slices, fresh lettuce, and mayo in a toasted bun.',
      },
      {
        name: 'Double Patty Chicken Burger',
        price: '₹160',
        description: 'Two crispy-fried chicken patties layered with melted cheese, fresh salad, and creamy dressing in a soft bun.',
      },
    ],
  },
  {
    id: 'signature-snacks',
    title: 'Signature Snacks',
    items: [
      {
        name: 'Creamy Mushroom with Garlic Toast',
        price: '₹160',
        description: 'Button mushrooms sautéed with garlic and herbs in rich cream, served beside warm buttered garlic toast.',
      },
    ],
  },
  {
    id: 'sandwiches',
    title: 'Sandwiches',
    items: [
      {
        name: 'Veg',
        price: '₹60',
        description: 'Fresh cucumber, tomato, onion, and spiced potato layered with green chutney between toasted bread slices.',
      },
      {
        name: 'Paneer',
        price: '₹80',
        description: 'Spiced paneer cubes tossed with peppers and herbs, grilled crisp between buttered sandwich bread.',
      },
      {
        name: 'Corn',
        price: '₹80',
        description: 'Sweet golden corn kernels folded into creamy peppered mayo with herbs and toasted crisp.',
      },
      {
        name: 'Chicken',
        price: '₹90',
        description: 'Shredded roasted chicken tossed in herb mayo and black pepper, pressed warm in toasted bread.',
      },
      {
        name: 'Extra Cheese',
        price: '₹20',
        addOn: true,
        description: 'An extra layer of rich melted cheese grilled right into your sandwich for added creaminess.',
      },
    ],
  },
  {
    id: 'maggi',
    title: 'Maggi',
    items: [
      {
        name: 'Veg',
        price: '₹70',
        description: 'Classic Masala Maggi noodles simmered hot with diced carrots, green peas, onions, and fragrant spices.',
      },
      {
        name: 'Chicken',
        price: '₹90',
        description: 'Steaming Masala Maggi noodles tossed with tender sautéed chicken pieces, onions, and savoury house spices.',
      },
    ],
  },
  {
    id: 'pasta',
    title: 'Pasta',
    items: [
      {
        name: 'White Sauce (Veg)',
        price: '₹130',
        description: 'Penne pasta and sweet corn simmered in velvety garlic white sauce, finished with herbs and fresh coriander.',
      },
      {
        name: 'White Sauce (Chicken)',
        price: '₹150',
        description: 'Penne pasta tossed with tender chicken and sautéed veggies in a smooth, garlicky white cream sauce.',
      },
      {
        name: 'Red Sauce (Veg)',
        price: '₹130',
        description: 'Penne simmered in a tangy slow-cooked tomato-basil sauce with roasted garlic, bell peppers, and herbs.',
      },
      {
        name: 'Chicken Red Sauce Pasta',
        price: '₹150',
        description: 'Penne pasta and juicy chicken chunks folded into a spiced tomato-garlic sauce finished with herbs.',
      },
    ],
  },
  {
    id: 'cold-beverages',
    title: 'Cold Beverages',
    items: [
      {
        name: 'Masala Cola',
        price: '₹50',
        description: 'Chilled cola fizzed over ice with roasted cumin, black salt, chaat masala, and fresh lime.',
      },
      {
        name: 'Jeera Soda',
        price: '₹50',
        description: 'Crisp chilled soda muddled with roasted cumin powder, black salt, and a squeeze of fresh lime.',
      },
      {
        name: 'Blue Lagoon',
        price: '₹100',
        description: 'Vibrant blue curaçao syrup shaken with zesty lemon juice, crushed ice, and sparkling chilled soda.',
      },
      {
        name: 'Fresh Lime Soda',
        price: '₹60',
        description: 'Freshly squeezed lime juice topped with chilled sparkling soda over ice, served sweet or salted.',
      },
      {
        name: 'Green Mint Cooler',
        price: '₹100',
        description: 'Crushed garden mint leaves muddled with fresh lime juice, sugar, and chilled soda over ice.',
      },
      {
        name: 'Classic Cold Coffee',
        price: '₹100',
        description: 'Freshly brewed coffee blended smooth with chilled milk, sugar, and ice until cool and frothy.',
      },
      {
        name: 'Cold Coffee with Ice Cream',
        price: '₹120',
        description: 'Chilled blended coffee and milk crowned with a generous scoop of creamy vanilla ice cream.',
      },
      {
        name: 'Gondhoraj Ghol',
        price: '₹80',
        description: 'Traditional Bengali whipped curd cooler infused with aromatic Gondhoraj lime zest, black salt, and ice.',
      },
    ],
  },
  {
    id: 'momo',
    title: 'Momo',
    items: [
      {
        name: 'Veg (5 Pcs)',
        price: '₹60',
        description: 'Hand-pleated dumplings stuffed with spiced cabbage, carrots, ginger, and spring onion, steamed until tender.',
      },
      {
        name: 'Chicken Fried Momo – Plain (5 Pcs)',
        price: '₹70',
        description: 'Juicy minced chicken and herb dumplings steamed first, then deep-fried crisp to a golden finish.',
      },
      {
        name: 'Chicken Pan-Fried Momo (5 Pcs)',
        price: '₹100',
        description: 'Steamed chicken momos pan-seared crisp and tossed in a fiery garlic, soy, and chilli glaze.',
      },
      {
        name: 'Afghani Chicken Momo (5 Pcs)',
        price: '₹150',
        description: 'Tender chicken dumplings coated in a mild spiced cashew-cream marinade and lightly charred until smoky.',
      },
    ],
  },
  {
    id: 'soups',
    title: 'Soups',
    items: [
      {
        name: 'Golden Corn',
        price: '₹90',
        description: 'Silky sweet corn broth simmered with finely chopped vegetables, crushed black pepper, and gentle ginger warmth.',
      },
      {
        name: 'Veg Hot & Sour',
        price: '₹100',
        description: 'Hearty vegetable broth simmered with shredded cabbage, carrots, soy, vinegar, garlic, and warming pepper.',
      },
      {
        name: 'Chicken Hot & Sour',
        price: '₹120',
        description: 'Shredded chicken and crisp vegetables simmered in a tangy soy-chilli broth sharpened with vinegar and pepper.',
      },
      {
        name: 'Spicy Chicken',
        price: '₹130',
        description: 'Warming shredded chicken soup simmered with crushed garlic, green chillies, fresh ginger, and dark soy.',
      },
    ],
  },
  {
    id: 'indian-food',
    title: 'Indian Food',
    items: [
      {
        name: 'Pav Bhaji',
        price: '₹80',
        description: 'Spiced mashed vegetables slow-simmered with butter and tomatoes, served hot with two toasted buttered pav.',
      },
    ],
  },
  {
    id: 'hot-beverages',
    title: 'Hot Beverages',
    items: [
      {
        name: 'Black Tea',
        price: '₹15',
        description: 'Brisk Assam tea leaves steeped hot in simmering water for a clean, aromatic winter cup.',
      },
      {
        name: 'Premium Darjeeling Tea (Small / Large)',
        price: '₹30 / ₹40',
        description: 'Whole-leaf Darjeeling tea gently steeped hot for a delicate floral aroma and golden warmth.',
      },
      {
        name: 'Green Tea',
        price: '₹30',
        description: 'Lightly steamed whole green tea leaves brewed gently for a crisp, soothing, and earthy infusion.',
      },
      {
        name: 'Ginger Mint Lemon Tea',
        price: '₹30',
        description: 'Freshly crushed ginger and mint steeped in hot black tea, finished with bright lemon juice.',
      },
      {
        name: 'Lemon Honey Tea',
        price: '₹30',
        description: 'Warm steeped tea brightened with freshly squeezed lemon juice and stirred with pure golden honey.',
      },
      {
        name: 'Blue Tea',
        price: '₹40',
        description: 'Dried butterfly pea flowers steeped in hot water for a calming, naturally sapphire herbal brew.',
      },
      {
        name: 'Hibiscus Tea',
        price: '₹40',
        description: 'Sun-dried crimson hibiscus petals brewed hot into a vibrant, tart, and gently floral infusion.',
      },
      {
        name: 'Lemon Masala Tea',
        price: '₹25',
        description: 'Spiced black tea brewed with warming whole spices and brightened with a squeeze of lemon.',
      },
      {
        name: 'Milk Tea',
        price: '₹30',
        description: 'Strong Assam tea simmered slowly with fresh whole milk and sugar until rich and comforting.',
      },
      {
        name: 'Malai Milk Tea',
        price: '₹40',
        description: 'Slow-simmered milk tea crowned with a velvety spoonful of thick, creamy malai on top.',
      },
      {
        name: 'Black Coffee',
        price: '₹30',
        description: 'Freshly brewed dark-roast coffee poured black for a bold, clean, and warming winter cup.',
      },
      {
        name: 'Milk Coffee',
        price: '₹40',
        description: 'Smooth dark-roast coffee whisked with steamed hot milk for a mellow, frothy café classic.',
      },
      {
        name: 'Hot Chocolate',
        price: '₹90',
        description: 'Rich cocoa melted slowly into steamed whole milk for a velvety, warming chocolate cup.',
      },
    ],
  },
  {
    id: 'mojito',
    title: 'Mojito',
    items: [
      {
        name: 'Virgin Mojito',
        price: '₹100',
        description: 'Fresh mint leaves muddled with zesty lime wedges, cane sugar, ice, and chilled sparkling soda.',
      },
      {
        name: 'Kacha Aam Mojito',
        price: '₹90',
        description: 'Tangy green mango pulp shaken with muddled mint, black salt, fresh lime, and sparkling soda.',
      },
      {
        name: 'Strawberry Mojito',
        price: '₹90',
        description: 'Sweet crushed strawberry purée muddled with fresh mint, tangy lime juice, and chilled sparkling soda.',
      },
      {
        name: 'Mango Mojito',
        price: '₹90',
        description: 'Ripe golden mango blended with muddled mint leaves, fresh lime, ice, and crisp sparkling soda.',
      },
      {
        name: 'Orange Mojito',
        price: '₹90',
        description: 'Bright citrus orange juice muddled with garden mint, lime wedges, crushed ice, and sparkling soda.',
      },
      {
        name: 'Green Apple Mojito',
        price: '₹90',
        description: 'Crisp tart green apple syrup muddled with fresh mint, lime juice, and sparkling chilled soda.',
      },
    ],
  },
  {
    id: 'milkshakes',
    title: 'Milkshakes',
    items: [
      {
        name: 'Oreo',
        price: '₹100',
        description: 'Crushed chocolate Oreo cookies spun thick with chilled whole milk and creamy vanilla ice cream.',
      },
      {
        name: 'Strawberry',
        price: '₹100',
        description: 'Sweet strawberries blended smooth with chilled milk and ice cream into a velvety pink shake.',
      },
      {
        name: 'Mango',
        price: '₹90',
        description: 'Ripe mango pulp whipped thick with chilled milk and vanilla ice cream until silky smooth.',
      },
      {
        name: 'Vanilla',
        price: '₹90',
        description: 'Classic vanilla ice cream blended with chilled whole milk into a smooth, thick, creamy shake.',
      },
      {
        name: 'Chocolate',
        price: '₹90',
        description: 'Rich dark cocoa and chocolate ice cream spun thick with chilled milk until velvety smooth.',
      },
      {
        name: 'Rose',
        price: '₹90',
        description: 'Fragrant rose syrup whipped with chilled milk and creamy ice cream for a floral classic.',
      },
      {
        name: 'Kesar',
        price: '₹90',
        description: 'Aromatic saffron strands steeped in chilled milk and blended smooth with rich creamy ice cream.',
      },
      {
        name: 'Add Ice Cream',
        price: '₹20',
        addOn: true,
        description: 'Top your milkshake with an extra scoop of creamy ice cream blended or floated on top.',
      },
    ],
  },
];
