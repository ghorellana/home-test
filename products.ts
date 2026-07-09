export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  inventory: number;
  description: string;
  imageUrl: string;
};

function productImage(label: string, background: string, accent: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img">
      <rect width="640" height="360" fill="${background}"/>
      <circle cx="500" cy="78" r="96" fill="${accent}" opacity="0.28"/>
      <rect x="72" y="78" width="250" height="204" rx="22" fill="#fffdfa" opacity="0.9"/>
      <path d="M116 239h162" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>
      <path d="M116 190h116" stroke="${accent}" stroke-width="18" stroke-linecap="round" opacity="0.72"/>
      <text x="360" y="199" fill="#18211f" font-family="Arial, sans-serif" font-size="34" font-weight="700">${label}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const products: Product[] = [
  {
    id: 'canvas-tote',
    name: 'Canvas Market Tote',
    sku: 'HM-TOTE-001',
    category: 'Daily Goods',
    price: 18,
    inventory: 12,
    description: 'Heavy cotton tote with reinforced handles for everyday errands.',
    imageUrl: productImage('Canvas Tote', '#D8E6DF', '#1F6F64'),
  },
  {
    id: 'ceramic-mug',
    name: 'Speckled Ceramic Mug',
    sku: 'HM-MUG-014',
    category: 'Kitchen',
    price: 14.5,
    inventory: 7,
    description: 'A 12 oz stoneware mug with a hand-dipped matte glaze.',
    imageUrl: productImage('Ceramic Mug', '#EFE3D2', '#9B3D31'),
  },
  {
    id: 'desk-lamp',
    name: 'Compact Desk Lamp',
    sku: 'HM-LAMP-022',
    category: 'Home Office',
    price: 42,
    inventory: 4,
    description: 'Adjustable LED lamp with three brightness settings.',
    imageUrl: productImage('Desk Lamp', '#E3E7EA', '#596E79'),
  },
  {
    id: 'linen-notebook',
    name: 'Linen Notebook Set',
    sku: 'HM-NOTE-009',
    category: 'Stationery',
    price: 22,
    inventory: 9,
    description: 'Three lay-flat notebooks with dotted, ruled, and blank pages.',
    imageUrl: productImage('Notebook Set', '#E9E0F0', '#6C5A86'),
  },
  {
    id: 'pour-over-kit',
    name: 'Pour Over Starter Kit',
    sku: 'HM-COFFEE-033',
    category: 'Kitchen',
    price: 58,
    inventory: 3,
    description: 'Glass dripper, filters, and scoop for a slow morning brew.',
    imageUrl: productImage('Pour Over', '#F0E0D4', '#7B553F'),
  },
  {
    id: 'wool-throw',
    name: 'Windowpane Wool Throw',
    sku: 'HM-THROW-018',
    category: 'Home',
    price: 86,
    inventory: 0,
    description: 'Soft woven throw blanket in a charcoal windowpane pattern.',
    imageUrl: productImage('Wool Throw', '#E1E2D9', '#3F4B45'),
  },
];
