export type MenuItem = {
  name: string;
  /** Keep prices exactly as printed, rupee sign included. */
  price: string;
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
      { name: 'Chicken Pop Bites (12 Pcs)', price: '₹110' },
      { name: 'Chicken Nuggets (6 Pcs)', price: '₹120' },
      { name: 'Chicken Cutlet (2 Pcs)', price: '₹140' },
      { name: 'Chicken Fingers (6 Pcs)', price: '₹120' },
      { name: 'Chicken Cheese Balls (6 Pcs)', price: '₹120' },
      { name: 'Classic Bengali Fish Fry', price: '₹90' },
      { name: 'Golden Veg Cutlet (2 Pcs)', price: '₹100' },
    ],
  },
  {
    id: 'burgers',
    title: 'Burgers',
    items: [
      { name: 'Classic Veg Burger', price: '₹100' },
      { name: 'Chicken Burger', price: '₹120' },
      { name: 'Double Cheese Chicken Burger', price: '₹150' },
      { name: 'Double Patty Chicken Burger', price: '₹160' },
    ],
  },
  {
    id: 'signature-snacks',
    title: 'Signature Snacks',
    items: [
      { name: 'Creamy Mushroom with Garlic Toast', price: '₹160' },
    ],
  },
  {
    id: 'sandwiches',
    title: 'Sandwiches',
    items: [
      { name: 'Veg', price: '₹60' },
      { name: 'Paneer', price: '₹80' },
      { name: 'Corn', price: '₹80' },
      { name: 'Chicken', price: '₹90' },
      { name: 'Extra Cheese', price: '₹20', addOn: true },
    ],
  },
  {
    id: 'maggi',
    title: 'Maggi',
    items: [
      { name: 'Veg', price: '₹70' },
      { name: 'Chicken', price: '₹90' },
    ],
  },
  {
    id: 'pasta',
    title: 'Pasta',
    items: [
      { name: 'White Sauce (Veg)', price: '₹130' },
      { name: 'White Sauce (Chicken)', price: '₹150' },
      { name: 'Red Sauce (Veg)', price: '₹130' },
      { name: 'Chicken Red Sauce Pasta', price: '₹150' },
    ],
  },
  {
    id: 'cold-beverages',
    title: 'Cold Beverages',
    items: [
      { name: 'Masala Cola', price: '₹50' },
      { name: 'Jeera Soda', price: '₹50' },
      { name: 'Blue Lagoon', price: '₹100' },
      { name: 'Fresh Lime Soda', price: '₹60' },
      { name: 'Green Mint Cooler', price: '₹100' },
      { name: 'Classic Cold Coffee', price: '₹100' },
      { name: 'Cold Coffee with Ice Cream', price: '₹120' },
      { name: 'Gondhoraj Ghol', price: '₹80' },
    ],
  },
  {
    id: 'momo',
    title: 'Momo',
    items: [
      { name: 'Veg (5 Pcs)', price: '₹60' },
      { name: 'Chicken Fried Momo – Plain (5 Pcs)', price: '₹70' },
      { name: 'Chicken Pan-Fried Momo (5 Pcs)', price: '₹100' },
      { name: 'Afghani Chicken Momo (5 Pcs)', price: '₹150' },
    ],
  },
  {
    id: 'soups',
    title: 'Soups',
    items: [
      { name: 'Golden Corn', price: '₹90' },
      { name: 'Veg Hot & Sour', price: '₹100' },
      { name: 'Chicken Hot & Sour', price: '₹120' },
      { name: 'Spicy Chicken', price: '₹130' },
    ],
  },
  {
    id: 'indian-food',
    title: 'Indian Food',
    items: [
      { name: 'Pav Bhaji', price: '₹80' },
    ],
  },
  {
    id: 'hot-beverages',
    title: 'Hot Beverages',
    items: [
      { name: 'Black Tea', price: '₹15' },
      { name: 'Premium Darjeeling Tea (Small / Large)', price: '₹30 / ₹40' },
      { name: 'Green Tea', price: '₹30' },
      { name: 'Ginger Mint Lemon Tea', price: '₹30' },
      { name: 'Lemon Honey Tea', price: '₹30' },
      { name: 'Blue Tea', price: '₹40' },
      { name: 'Hibiscus Tea', price: '₹40' },
      { name: 'Lemon Masala Tea', price: '₹25' },
      { name: 'Milk Tea', price: '₹30' },
      { name: 'Malai Milk Tea', price: '₹40' },
      { name: 'Black Coffee', price: '₹30' },
      { name: 'Milk Coffee', price: '₹40' },
      { name: 'Hot Chocolate', price: '₹90' },
    ],
  },
  {
    id: 'mojito',
    title: 'Mojito',
    items: [
      { name: 'Virgin Mojito', price: '₹100' },
      { name: 'Kacha Aam Mojito', price: '₹90' },
      { name: 'Strawberry Mojito', price: '₹90' },
      { name: 'Mango Mojito', price: '₹90' },
      { name: 'Orange Mojito', price: '₹90' },
      { name: 'Green Apple Mojito', price: '₹90' },
    ],
  },
  {
    id: 'milkshakes',
    title: 'Milkshakes',
    items: [
      { name: 'Oreo', price: '₹100' },
      { name: 'Strawberry', price: '₹100' },
      { name: 'Mango', price: '₹90' },
      { name: 'Vanilla', price: '₹90' },
      { name: 'Chocolate', price: '₹90' },
      { name: 'Rose', price: '₹90' },
      { name: 'Kesar', price: '₹90' },
      { name: 'Add Ice Cream', price: '₹20', addOn: true },
    ],
  },
];
