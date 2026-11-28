import { CuisineInfo } from '../types/recipe';

export const CUISINES: CuisineInfo[] = [
  {
    slug: 'indian',
    name: 'Indian',
    country: 'India',
    region: 'Asia',
    tagline: 'Layered whole spices, slow-simmered sauces, and aromatic rice dishes.',
    introduction:
      'Indian cooking spans vastly different regional traditions—from buttery northern tomato gravies and tandoor flatbreads to coconut-tempered southern curries and fragrant layered biryanis. Blooming whole spices in warm ghee or oil builds deep aroma before simmering.',
    pantryStaples: ['Basmati rice', 'Garam masala', 'Kashmiri chili', 'Turmeric', 'Ghee', 'Fresh ginger & garlic'],
  },
  {
    slug: 'italian',
    name: 'Italian',
    country: 'Italy',
    region: 'Europe',
    tagline: 'Ingredient-first simplicity anchored by olive oil, ripe tomatoes, and grains.',
    introduction:
      'Italian cuisine celebrates restraint and seasonality. Whether kneading high-hydration dough for Neapolitan-style pizza or emulsifying starchy pasta water with browned mushrooms and Parmigiano-Reggiano, technique lets a handful of good ingredients shine.',
    pantryStaples: ['Extra-virgin olive oil', 'San Marzano tomatoes', 'Parmigiano-Reggiano', 'Type 00 flour', 'Fresh basil', 'Tagliatelle'],
  },
  {
    slug: 'japanese',
    name: 'Japanese',
    country: 'Japan',
    region: 'Asia',
    tagline: 'Balanced umami broths, seasoned sushi rice, and careful knife work.',
    introduction:
      'Japanese home and street-food traditions focus on harmony of texture, temperature, and umami. Fermented pastes like miso, kombu dashi, and crisp toasted nori bring savory depth without heaviness.',
    pantryStaples: ['Red & white miso', 'Short-grain rice', 'Rice vinegar', 'Toasted nori', 'Soy sauce', 'Toasted sesame oil'],
  },
  {
    slug: 'korean',
    name: 'Korean',
    country: 'South Korea',
    region: 'Asia',
    tagline: 'Vibrant fermented pastes, crisp vegetable banchan, and sizzling pancakes.',
    introduction:
      'Korean cooking balances bright acidity, toasted sesame warmth, and fermented complexity. Bowls like bibimbap bring individually seasoned vegetables together over rice, while savory scallion-and-vegetable pancakes turn everyday produce crisp and comforting.',
    pantryStaples: ['Gochujang', 'Toasted sesame oil', 'Soy sauce', 'Short-grain rice', 'Scallions', 'Sesame seeds'],
  },
  {
    slug: 'mexican',
    name: 'Mexican',
    country: 'Mexico',
    region: 'Americas',
    tagline: 'Charred chilies, heirloom corn, bright citrus, and hearty legumes.',
    introduction:
      'From handmade nixtamalized corn tortillas to smoky roasted vegetables and tangy pickled red onions, Mexican cuisine weaves earthy dried chilies, fresh herbs, and bright lime acidity into every bite.',
    pantryStaples: ['Corn tortillas', 'Black beans', 'Cumin', 'Smoked paprika', 'Fresh cilantro', 'Limes'],
  },
  {
    slug: 'thai',
    name: 'Thai',
    country: 'Thailand',
    region: 'Asia',
    tagline: 'Aromatic curry pastes, fresh herbs, coconut milk, and bright heat.',
    introduction:
      'Thai cooking achieves balance across spicy, sweet, salty, and sour notes. Fragrant pastes pounded with lemongrass, galangal, and green chilies simmer gently in rich coconut milk alongside crisp vegetables and sweet basil.',
    pantryStaples: ['Green curry paste', 'Full-fat coconut milk', 'Jasmine rice', 'Thai sweet basil', 'Lime leaves', 'Fish sauce or tamari'],
  },
  {
    slug: 'french',
    name: 'French',
    country: 'France',
    region: 'Europe',
    tagline: 'Patient vegetable stews, aromatic mirepoix, and regional market cooking.',
    introduction:
      'Beyond classic pastry and sauces, everyday French provincial cooking excels at coaxing sweetness from summer produce through gentle sautéing, fresh thyme, bay leaf, and good olive oil.',
    pantryStaples: ['Extra-virgin olive oil', 'Fresh thyme', 'Garlic', 'Bay leaves', 'Herbes de Provence', 'Ripe tomatoes'],
  },
  {
    slug: 'american',
    name: 'American',
    country: 'United States',
    region: 'Americas',
    tagline: 'Regional comfort staples, weekend baking, and harvest griddle classics.',
    introduction:
      'American home cooking blends immigrant traditions with regional ingredients—from buttermilk griddle cakes drizzled with maple syrup to slow-cooked stews and seasonal fruit pies.',
    pantryStaples: ['All-purpose flour', 'Buttermilk', 'Pure maple syrup', 'Cultured butter', 'Baking powder', 'Blueberries'],
  },
  {
    slug: 'chinese',
    name: 'Chinese',
    country: 'China',
    region: 'Asia',
    tagline: 'High-heat wok aromatics, hand-pulled noodles, and regional spice.',
    introduction:
      'Spanning Sichuan, Cantonese, Hunan, and northern noodle traditions, Chinese cuisine pairs precise heat control with ginger, scallions, fermented bean pastes, and fragrant oils.',
    pantryStaples: ['Light soy sauce', 'Chinkiang black vinegar', 'Toasted sesame oil', 'Shaoxing wine', 'Ginger', 'Scallions'],
  },
  {
    slug: 'turkish',
    name: 'Turkish',
    country: 'Turkey',
    region: 'Middle East & Africa',
    tagline: 'Olive-oil braised vegetables, warm flatbreads, and yogurt meze.',
    introduction:
      'Bridging Mediterranean and Anatolian kitchens, Turkish cooking highlights sun-ripened peppers, eggplant, sumac, pomegranate molasses, and slow-baked savory pastries.',
    pantryStaples: ['Aleppo pepper', 'Sumac', 'Olive oil', 'Pomegranate molasses', 'Strained yogurt', 'Mint'],
  },
  {
    slug: 'greek',
    name: 'Greek',
    country: 'Greece',
    region: 'Europe',
    tagline: 'Sun-drenched Mediterranean produce, wild oregano, and brined cheeses.',
    introduction:
      'Greek home cooking centers on crisp seasonal salads, lemon-herb roasted vegetables, phyllo pies, and abundant extra-virgin olive oil.',
    pantryStaples: ['Extra-virgin olive oil', 'Dried Greek oregano', 'Feta cheese', 'Lemons', 'Kalamata olives', 'Dill'],
  },
  {
    slug: 'spanish',
    name: 'Spanish',
    country: 'Spain',
    region: 'Europe',
    tagline: 'Saffron-infused rice, smoked paprika, and communal tapas.',
    introduction:
      'Spanish kitchens celebrate coastal seafood, saffron, roasted peppers, and crusty bread rubbed with ripe tomato and olive oil.',
    pantryStaples: ['Saffron threads', 'Smoked pimentón', 'Bomba rice', 'Olive oil', 'Sherry vinegar', 'Garlic'],
  },
  {
    slug: 'lebanese',
    name: 'Lebanese',
    country: 'Lebanon',
    region: 'Middle East & Africa',
    tagline: 'Fresh herb salads, creamy tahini, and warm spiced grain bowls.',
    introduction:
      'Lebanese tables gather around abundant meze—lemony tabbouleh, silky chickpea hummus, roasted eggplant, and warm flatbreads fragrant with za’atar.',
    pantryStaples: ['Tahini', 'Za’atar', 'Chickpeas', 'Flat-leaf parsley', 'Lemons', 'Olive oil'],
  },
  {
    slug: 'vietnamese',
    name: 'Vietnamese',
    country: 'Vietnam',
    region: 'Asia',
    tagline: 'Clear aromatic broths, crisp fresh herbs, and bright dipping sauces.',
    introduction:
      'Vietnamese dishes balance warm star anise and cinnamon broths with mountains of fresh mint, cilantro, crisp pickled vegetables, and rice noodles.',
    pantryStaples: ['Rice noodles', 'Star anise', 'Fresh herbs', 'Fish sauce', 'Limes', 'Rice paper'],
  },
  {
    slug: 'indonesian',
    name: 'Indonesian',
    country: 'Indonesia',
    region: 'Asia',
    tagline: 'Archipelago spice pastes, sweet soy glazes, and toasted coconut.',
    introduction:
      'Indonesian cooking layers shallots, candlenuts, lemongrass, turmeric, and kecap manis into vibrant sambals, fried rice, and braised dishes.',
    pantryStaples: ['Kecap manis', 'Shallots', 'Lemongrass', 'Turmeric', 'Coconut milk', 'Tamarind'],
  },
  {
    slug: 'ethiopian',
    name: 'Ethiopian',
    country: 'Ethiopia',
    region: 'Middle East & Africa',
    tagline: 'Warm berbere spice blends, lentil stews, and tangy teff flatbread.',
    introduction:
      'Shared from a single communal platter of spongy injera, Ethiopian cuisine features richly spiced red lentil wots, greens, and clarified spiced butter.',
    pantryStaples: ['Berbere spice', 'Red lentils', 'Teff flour', 'Red onions', 'Cardamom', 'Garlic'],
  },
  {
    slug: 'british',
    name: 'British',
    country: 'United Kingdom',
    region: 'Europe',
    tagline: 'Hearty seasonal pies, Sunday roasts, and afternoon baking.',
    introduction:
      'Contemporary British home cooking pairs orchard fruits, root vegetables, and farmhouse cheeses with comforting tarts, scones, and savory bakes.',
    pantryStaples: ['Self-raising flour', 'Sharp cheddar', 'Cultured butter', 'Mustard', 'Bramley or tart apples', 'Oats'],
  },
  {
    slug: 'moroccan',
    name: 'Moroccan',
    country: 'Morocco',
    region: 'Middle East & Africa',
    tagline: 'Slow-braised tagines, preserved lemon, saffron, and sweet-savory spices.',
    introduction:
      'Moroccan kitchens blend warm cumin, ginger, cinnamon, and saffron with olives, dried fruits, and fluffy steamed couscous.',
    pantryStaples: ['Ras el hanout', 'Preserved lemon', 'Couscous', 'Cumin', 'Fresh cilantro', 'Almonds'],
  },
];

export const CONTINENT_GROUPS: Array<{
  region: CuisineInfo['region'];
  description: string;
}> = [
  {
    region: 'Asia',
    description: 'Spice routes, fermented umami, wok traditions, and fragrant rice kitchens.',
  },
  {
    region: 'Europe',
    description: 'Mediterranean olive groves, hearth baking, and slow-simmered regional classics.',
  },
  {
    region: 'Americas',
    description: 'Heirloom corn, smoky chilies, orchard harvests, and weekend griddle traditions.',
  },
  {
    region: 'Middle East & Africa',
    description: 'Warm spice blends, shared flatbreads, tahini, and vibrant herb-packed plates.',
  },
];
