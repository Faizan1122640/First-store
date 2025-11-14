import { Product, Review, Category } from '../types';

// Mock product images using the image generation API
const generateProductImage = (productName: string, index: number) => {
  const prompts = [
    `elegant ${productName} fashion photography, studio lighting, professional model, clean background, high quality, commercial style`,
    `${productName} lifestyle shot, natural lighting, urban setting, fashionable woman, modern styling`,
    `${productName} detail shot, texture focus, fabric close-up, quality craftsmanship, neutral background`
  ];
  
  return `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompts[index % prompts.length])}&image_size=square_hd`;
};

export const products: Product[] = [
  {
    id: '1',
    name: 'Elegant Black Dress',
    price: 129.99,
    originalPrice: 159.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20black%20dress%20on%20mannequin%20minimalist%20fashion%20photography%20soft%20lighting&image_size=portrait_4_3'],
    category: 'Dresses',
    description: 'A timeless elegant black dress perfect for any occasion. Made from premium fabric with a flattering silhouette.',
    colors: ['Black', 'Navy', 'Burgundy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    brand: 'Elegance',
    inStock: true,
    isNew: true,
    rating: 4.5,
    reviewCount: 12,
    createdAt: new Date('2024-01-15'),
    features: ['Premium fabric', 'Flattering silhouette', 'Timeless design']
  },
  {
    id: '2',
    name: 'Classic Wool Blazer',
    price: 249.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20wool%20blazer%20on%20mannequin%20business%20fashion%20photography&image_size=portrait_4_3'],
    category: 'Outerwear',
    description: 'A sophisticated wool blazer perfect for professional settings. Tailored fit with premium materials.',
    colors: ['Black', 'Charcoal', 'Navy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    brand: 'Professional',
    inStock: true,
    isNew: false,
    rating: 4.3,
    reviewCount: 8,
    createdAt: new Date('2024-01-10'),
    features: ['Premium wool', 'Tailored fit', 'Professional style']
  },
  {
    id: '3',
    name: 'Silk Midi Dress',
    price: 189.99,
    originalPrice: 229.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20silk%20midi%20dress%20flowing%20fabric%20fashion%20photography&image_size=portrait_4_3'],
    category: 'Dresses',
    description: 'Luxurious silk midi dress with flowing silhouette. Perfect for special occasions and evening wear.',
    colors: ['Emerald Green', 'Midnight Blue', 'Burgundy'],
    sizes: ['XS', 'S', 'M', 'L'],
    brand: 'Luxury',
    inStock: true,
    isNew: true,
    rating: 4.7,
    reviewCount: 15,
    createdAt: new Date('2024-01-20'),
    features: ['Luxurious silk', 'Flowing silhouette', 'Evening wear']
  },
  {
    id: '4',
    name: 'High-Waist Trousers',
    price: 99.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=women%20high%20waist%20trousers%20on%20mannequin%20professional%20fashion&image_size=portrait_4_3'],
    category: 'Bottoms',
    description: 'Comfortable and stylish high-waist trousers. Versatile design suitable for both office and casual wear.',
    colors: ['Black', 'Navy', 'Gray'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    brand: 'Comfort',
    inStock: true,
    isNew: false,
    rating: 4.2,
    reviewCount: 6,
    createdAt: new Date('2024-01-05'),
    features: ['High-waist design', 'Comfortable fit', 'Versatile style']
  },
  {
    id: '5',
    name: 'Cashmere Sweater',
    price: 179.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20cashmere%20sweater%20on%20mannequin%20soft%20texture%20fashion&image_size=portrait_4_3'],
    category: 'Tops',
    description: 'Ultra-soft cashmere sweater with relaxed fit. Perfect for layering or wearing alone.',
    colors: ['Cream', 'Gray', 'Black'],
    sizes: ['S', 'M', 'L', 'XL'],
    brand: 'Premium',
    inStock: true,
    isNew: false,
    rating: 4.6,
    reviewCount: 10,
    createdAt: new Date('2024-01-08'),
    features: ['Ultra-soft cashmere', 'Relaxed fit', 'Premium quality']
  },
  {
    id: '6',
    name: 'Leather Ankle Boots',
    price: 199.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=women%20leather%20ankle%20boots%20fashion%20photography%20product%20shot&image_size=portrait_4_3'],
    category: 'Shoes',
    description: 'Premium leather ankle boots with comfortable heel height. Versatile design for all seasons.',
    colors: ['Black', 'Brown', 'Tan'],
    sizes: ['5', '6', '7', '8', '9', '10'],
    brand: 'Footwear',
    inStock: true,
    isNew: true,
    rating: 4.4,
    reviewCount: 9,
    createdAt: new Date('2024-01-18'),
    features: ['Premium leather', 'Comfortable heel', 'Versatile design']
  },
  {
    id: '7',
    name: 'Linen Blouse',
    price: 79.99,
    images: ['https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=women%20linen%20blouse%20on%20mannequin%20casual%20summer%20fashion&image_size=portrait_4_3'],
    category: 'Tops',
    description: 'Breathable linen blouse perfect for warm weather. Relaxed fit with natural texture.',
    colors: ['White', 'Beige', 'Light Blue'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    brand: 'Natural',
    inStock: true,
    isNew: false,
    rating: 4.1,
    reviewCount: 5,
    createdAt: new Date('2024-01-12'),
    features: ['Breathable linen', 'Natural texture', 'Relaxed fit']
  }
];

export const mockProducts: Product[] = products;

export const mockReviews: Review[] = [
  {
    id: '1',
    userId: '1',
    userName: 'Sarah M.',
    userAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20woman%20headshot%2C%20friendly%20smile%2C%20clean%20background&image_size=square',
    productId: '1',
    rating: 5,
    comment: 'Absolutely love this blazer! The quality is exceptional and the fit is perfect. I\'ve worn it to multiple business meetings and received so many compliments.',
    verifiedPurchase: true,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    userId: '2',
    userName: 'Emma K.',
    productId: '1',
    rating: 4,
    comment: 'Great blazer, true to size. The wool blend feels premium and it\'s perfect for both work and casual occasions.',
    verifiedPurchase: true,
    createdAt: new Date('2024-01-10')
  },
  {
    id: '3',
    userId: '3',
    userName: 'Lisa R.',
    productId: '2',
    rating: 5,
    comment: 'This silk dress is stunning! The emerald green color is rich and the fabric drapes beautifully. Perfect for special occasions.',
    verifiedPurchase: true,
    createdAt: new Date('2024-01-20')
  }
];

export const reviews = [
  {
    id: '1',
    productId: '1',
    userId: '1',
    rating: 5,
    comment: 'Absolutely love this dress! The quality is amazing and it fits perfectly.',
    createdAt: '2024-01-15T10:30:00Z',
    userName: 'Sarah M.'
  },
  {
    id: '2',
    productId: '1',
    userId: '2',
    rating: 4,
    comment: 'Great dress, very comfortable and stylish. Runs a bit small though.',
    createdAt: '2024-01-10T14:20:00Z',
    userName: 'Emma K.'
  },
  {
    id: '3',
    productId: '2',
    userId: '3',
    rating: 5,
    comment: 'Perfect blazer for work! Professional and comfortable.',
    createdAt: '2024-01-08T09:15:00Z',
    userName: 'Lisa R.'
  }
];

export const categories = [
  {
    id: '1',
    name: 'Dresses',
    slug: 'dresses',
    image: generateProductImage('fashion dresses collection', 0),
    subcategories: ['Midi Dresses', 'Maxi Dresses', 'Cocktail Dresses', 'Casual Dresses']
  },
  {
    id: '2',
    name: 'Tops',
    slug: 'tops',
    image: generateProductImage('women tops collection', 0),
    subcategories: ['Blouses', 'Shirts', 'Sweaters', 'T-Shirts']
  },
  {
    id: '3',
    name: 'Bottoms',
    slug: 'bottoms',
    image: generateProductImage('women pants skirts', 0),
    subcategories: ['Trousers', 'Jeans', 'Skirts', 'Shorts']
  },
  {
    id: '4',
    name: 'Outerwear',
    slug: 'outerwear',
    image: generateProductImage('women jackets coats', 0),
    subcategories: ['Blazers', 'Coats', 'Jackets', 'Cardigans']
  },
  {
    id: '5',
    name: 'Shoes',
    slug: 'shoes',
    image: generateProductImage('women shoes collection', 0),
    subcategories: ['Boots', 'Heels', 'Flats', 'Sneakers']
  },
  {
    id: '6',
    name: 'Accessories',
    slug: 'accessories',
    image: generateProductImage('women accessories', 0),
    subcategories: ['Bags', 'Jewelry', 'Scarves', 'Belts']
  }
];