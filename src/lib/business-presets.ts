import {
  Store, Smartphone, Shirt, Utensils, Drumstick, Beer, Hammer, Sparkles, Croissant, PencilRuler, ShoppingBasket,
  type LucideIcon,
} from 'lucide-react';

/**
 * Catalogues prêts à l'emploi par type de commerce.
 * Le commerçant choisit son métier, coche ce qu'il vend et met un prix : pas de saisie de noms.
 * Pas de prix ici : ils varient trop d'une ville et d'un fournisseur à l'autre.
 */

/** [nom, unité (défaut "pièce"), stock suivi (défaut oui)] */
export type PresetItem = string | [name: string, unit?: string, trackStock?: boolean];

export interface PresetCategory {
  name: string;
  items: PresetItem[];
}

export interface BusinessPreset {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  categories: PresetCategory[];
}

/** Couleurs des rayons, dans l'ordre. */
export const CATEGORY_COLORS = ['#FF6B35', '#4ECDC4', '#6C5CE7', '#F7B731', '#26A69A', '#EF5350', '#5C6BC0', '#8D6E63'];

export const BUSINESS_PRESETS: BusinessPreset[] = [
  {
    id: 'epicerie',
    label: 'Boutique / alimentation',
    hint: 'Riz, huile, sucre, boissons, savon…',
    icon: ShoppingBasket,
    categories: [
      { name: 'Céréales et farines', items: [['Riz local', 'kg'], ['Riz importé', 'kg'], ['Maïs', 'kg'], ['Mil', 'kg'], ['Haricot niébé', 'kg'], ['Farine de blé', 'kg'], ['Spaghetti', 'paquet'], ['Macaroni', 'paquet']] },
      { name: 'Huile, sucre, condiments', items: [['Huile 1 L', 'bouteille'], ['Huile 5 L', 'bidon'], ['Sucre en poudre', 'kg'], ['Sucre en morceaux', 'paquet'], ['Sel', 'sachet'], ['Cubes de bouillon', 'sachet'], ['Tomate concentrée', 'boîte'], ['Piment et épices', 'sachet'], ['Lait en poudre', 'sachet'], ['Lait concentré', 'boîte'], ['Café', 'sachet'], ['Thé', 'boîte']] },
      { name: 'Conserves et biscuits', items: [['Sardines en boîte', 'boîte'], ['Biscuits', 'paquet'], ['Bonbons', 'sachet'], ['Pâte à tartiner', 'pot']] },
      { name: 'Boissons', items: [['Eau en sachet', 'sachet'], ['Eau minérale 1,5 L', 'bouteille'], ['Boisson gazeuse 33 cl', 'bouteille'], ['Jus de fruit', 'bouteille'], ['Jus de bissap', 'sachet']] },
      { name: 'Hygiène et entretien', items: [['Savon de toilette'], ['Savon de ménage'], ['Lessive en poudre', 'sachet'], ['Dentifrice'], ['Papier hygiénique', 'rouleau'], ['Allumettes', 'boîte'], ['Bougie'], ['Piles']] },
    ],
  },
  {
    id: 'electronique',
    label: 'Électronique et téléphones',
    hint: 'Téléphones, chargeurs, télévisions, énergie solaire…',
    icon: Smartphone,
    categories: [
      { name: 'Téléphones', items: ['Téléphone Android', 'Téléphone basique', 'Téléphone d\'occasion'] },
      { name: 'Accessoires téléphone', items: ['Chargeur', 'Câble USB', 'Écouteurs', 'Casque Bluetooth', 'Coque de protection', 'Film de protection d\'écran', 'Batterie externe', 'Carte mémoire', 'Clé USB', 'Support téléphone'] },
      { name: 'Télévision et son', items: ['Télévision', 'Décodeur', 'Antenne', 'Enceinte Bluetooth', 'Radio'] },
      { name: 'Électroménager', items: ['Ventilateur', 'Fer à repasser', 'Bouilloire électrique', 'Mixeur', 'Réfrigérateur', 'Congélateur', 'Réchaud électrique'] },
      { name: 'Informatique', items: ['Ordinateur portable', 'Souris', 'Clavier', 'Imprimante', 'Cartouche d\'encre', 'Câble HDMI'] },
      { name: 'Énergie et éclairage', items: ['Ampoule LED', 'Lampe solaire', 'Panneau solaire', 'Batterie solaire', 'Onduleur', 'Multiprise', 'Lampe torche'] },
      { name: 'Services', items: [['Réparation de téléphone', 'service', false], ['Changement d\'écran', 'service', false], ['Déblocage / formatage', 'service', false], ['Installation', 'service', false]] },
    ],
  },
  {
    id: 'vetements',
    label: 'Vêtements, chaussures, tissus',
    hint: 'Pagnes, robes, chemises, sandales…',
    icon: Shirt,
    categories: [
      { name: 'Hommes', items: ['Chemise', 'Pantalon', 'T-shirt', 'Costume', 'Tenue traditionnelle', 'Short'] },
      { name: 'Femmes', items: ['Robe', 'Jupe', 'Ensemble en pagne', 'Chemisier', 'Foulard', 'Tenue traditionnelle'] },
      { name: 'Enfants', items: ['Ensemble enfant', 'T-shirt enfant', 'Robe enfant', 'Uniforme scolaire'] },
      { name: 'Chaussures', items: [['Sandales', 'paire'], ['Chaussures de ville', 'paire'], ['Baskets', 'paire'], ['Tongs', 'paire'], ['Chaussures enfant', 'paire']] },
      { name: 'Tissus', items: [['Pagne wax', 'pagne'], ['Faso Dan Fani', 'pagne'], ['Bazin', 'mètre'], ['Dentelle', 'mètre'], ['Tissu uni', 'mètre']] },
      { name: 'Accessoires', items: ['Sac à main', 'Ceinture', 'Casquette', 'Lunettes', 'Montre', 'Bijoux'] },
    ],
  },
  {
    id: 'restaurant',
    label: 'Restaurant, maquis, buvette',
    hint: 'Plats, boissons, brochettes…',
    icon: Utensils,
    categories: [
      { name: 'Plats', items: [['Riz gras', 'plat', false], ['Riz sauce', 'plat', false], ['Tô sauce', 'plat', false], ['Haricot', 'plat', false], ['Spaghetti', 'plat', false], ['Poulet braisé', 'plat', false], ['Poisson braisé', 'plat', false], ['Brochettes', 'plat', false], ['Alloco', 'plat', false], ['Frites', 'plat', false], ['Attiéké', 'plat', false], ['Salade', 'plat', false]] },
      { name: 'Boissons', items: [['Eau', 'bouteille'], ['Bissap', 'bouteille'], ['Jus de gingembre', 'bouteille'], ['Zoom-koom', 'bouteille'], ['Boisson gazeuse', 'bouteille'], ['Bière', 'bouteille'], ['Dolo', 'calebasse', false], ['Café', 'tasse', false], ['Thé', 'tasse', false]] },
      { name: 'Suppléments', items: [['Pain', 'pièce', false], ['Œuf', 'pièce', false], ['Sauce supplémentaire', 'portion', false]] },
    ],
  },
  {
    id: 'fastfood',
    label: 'Fast-food, snack',
    hint: 'Burgers, poulet frit, frites, shawarma, menus…',
    icon: Drumstick,
    categories: [
      { name: 'Sandwichs et burgers', items: [['Burger', 'pièce', false], ['Cheeseburger', 'pièce', false], ['Sandwich poulet', 'pièce', false], ['Hot-dog', 'pièce', false], ['Shawarma', 'pièce', false], ['Tacos', 'pièce', false], ['Panini', 'pièce', false]] },
      { name: 'Poulet et frites', items: [['Poulet frit (morceau)', 'pièce', false], ['Ailes de poulet', 'portion', false], ['Nuggets', 'portion', false], ['Frites', 'portion', false], ['Alloco', 'portion', false], ['Brochettes', 'portion', false]] },
      { name: 'Pizzas', items: [['Pizza petite', 'pièce', false], ['Pizza moyenne', 'pièce', false], ['Pizza grande', 'pièce', false]] },
      { name: 'Menus', items: [['Menu burger', 'menu', false], ['Menu poulet', 'menu', false], ['Menu shawarma', 'menu', false], ['Menu enfant', 'menu', false]] },
      { name: 'Suppléments', items: [['Fromage en plus', 'portion', false], ['Œuf', 'pièce', false], ['Sauce', 'portion', false], ['Salade', 'portion', false]] },
      { name: 'Boissons', items: [['Boisson gazeuse', 'bouteille'], ['Eau', 'bouteille'], ['Jus', 'bouteille'], ['Bissap', 'bouteille'], ['Jus de gingembre', 'bouteille'], ['Café', 'tasse', false]] },
      { name: 'Desserts', items: [['Glace', 'boule', false], ['Beignet', 'pièce', false], ['Gâteau', 'pièce', false], ['Crêpe', 'pièce', false]] },
    ],
  },
  {
    id: 'depot',
    label: 'Dépôt de boissons',
    hint: 'Bières, sodas, eau, jus…',
    icon: Beer,
    categories: [
      { name: 'Bières', items: [['Bière 65 cl', 'bouteille'], ['Bière 33 cl', 'bouteille'], ['Casier de bière', 'casier']] },
      { name: 'Sodas', items: [['Soda 33 cl', 'bouteille'], ['Soda 1 L', 'bouteille'], ['Soda 1,5 L', 'bouteille'], ['Casier de soda', 'casier']] },
      { name: 'Eaux', items: [['Eau minérale 0,5 L', 'bouteille'], ['Eau minérale 1,5 L', 'bouteille'], ['Pack d\'eau', 'pack'], ['Eau en sachet', 'sachet']] },
      { name: 'Jus et énergisantes', items: [['Jus 1 L', 'bouteille'], ['Jus en boîte', 'boîte'], ['Boisson énergisante', 'canette']] },
      { name: 'Vins et liqueurs', items: [['Vin rouge', 'bouteille'], ['Vin blanc', 'bouteille'], ['Liqueur', 'bouteille']] },
      { name: 'Divers', items: [['Glaçons', 'sachet', false]] },
    ],
  },
  {
    id: 'quincaillerie',
    label: 'Quincaillerie, matériaux',
    hint: 'Ciment, fer, peinture, câbles, outils…',
    icon: Hammer,
    categories: [
      { name: 'Construction', items: [['Ciment', 'sac'], ['Fer à béton 8', 'barre'], ['Fer à béton 10', 'barre'], ['Fer à béton 12', 'barre'], ['Tôle', 'feuille'], ['Clous', 'kg'], ['Fil de fer', 'kg'], ['Grillage', 'rouleau']] },
      { name: 'Peinture', items: [['Peinture', 'pot'], ['Pinceau'], ['Rouleau de peinture'], ['Diluant', 'litre']] },
      { name: 'Électricité', items: [['Câble électrique', 'mètre'], ['Interrupteur'], ['Prise'], ['Disjoncteur'], ['Ampoule'], ['Douille'], ['Ruban isolant', 'rouleau']] },
      { name: 'Plomberie', items: [['Tuyau PVC', 'barre'], ['Robinet'], ['Coude PVC'], ['Colle PVC', 'tube'], ['Flexible']] },
      { name: 'Outils', items: ['Marteau', 'Pelle', 'Pioche', 'Scie', 'Tournevis', 'Pince', 'Mètre ruban', 'Brouette'] },
      { name: 'Serrurerie', items: ['Cadenas', 'Serrure', 'Charnière', 'Verrou', 'Poignée'] },
    ],
  },
  {
    id: 'beaute',
    label: 'Beauté et cosmétiques',
    hint: 'Karité, crèmes, mèches, parfums…',
    icon: Sparkles,
    categories: [
      { name: 'Soins du corps', items: [['Beurre de karité', 'pot'], ['Huile de karité', 'bouteille'], ['Savon au karité'], ['Lait corporel', 'tube'], ['Vaseline', 'pot'], ['Déodorant'], ['Parfum'], ['Eau de Cologne']] },
      { name: 'Cheveux', items: [['Mèches', 'paquet'], ['Perruque'], ['Crème coiffante', 'pot'], ['Shampoing', 'bouteille'], ['Après-shampoing', 'bouteille'], ['Huile pour cheveux', 'bouteille'], ['Peigne'], ['Bonnet']] },
      { name: 'Maquillage', items: ['Rouge à lèvres', 'Fond de teint', 'Vernis à ongles', 'Faux ongles', 'Mascara'] },
      { name: 'Hygiène', items: ['Savon de toilette', 'Dentifrice', 'Brosse à dents', ['Serviettes hygiéniques', 'paquet'], ['Couches bébé', 'paquet']] },
    ],
  },
  {
    id: 'boulangerie',
    label: 'Boulangerie, pâtisserie',
    hint: 'Pain, croissants, gâteaux, beignets…',
    icon: Croissant,
    categories: [
      { name: 'Pains', items: [['Baguette', 'pièce', false], ['Pain de mie', 'pièce', false], ['Petit pain', 'pièce', false]] },
      { name: 'Viennoiseries', items: [['Croissant', 'pièce', false], ['Pain au chocolat', 'pièce', false], ['Brioche', 'pièce', false]] },
      { name: 'Pâtisserie', items: [['Gâteau', 'pièce', false], ['Beignet', 'pièce', false], ['Cake', 'pièce', false], ['Gâteau d\'anniversaire', 'pièce', false], ['Biscuit maison', 'paquet', false]] },
      { name: 'Boissons', items: [['Café', 'tasse', false], ['Jus', 'bouteille'], ['Lait', 'sachet'], ['Yaourt', 'pot']] },
    ],
  },
  {
    id: 'papeterie',
    label: 'Papeterie, fournitures',
    hint: 'Cahiers, stylos, photocopie…',
    icon: PencilRuler,
    categories: [
      { name: 'Cahiers et papier', items: ['Cahier 96 pages', 'Cahier 192 pages', 'Cahier de dessin', 'Cahier de brouillon', ['Papier A4', 'ramette'], ['Enveloppes', 'paquet']] },
      { name: 'Écriture', items: ['Stylo bille', 'Crayon', 'Gomme', 'Taille-crayon', 'Règle', 'Compas', 'Équerre', 'Surligneur', 'Marqueur'] },
      { name: 'Fournitures', items: ['Colle', 'Ciseaux', 'Agrafeuse', ['Agrafes', 'boîte'], 'Chemise cartonnée', 'Classeur'] },
      { name: 'Scolaire', items: ['Cartable', 'Trousse', 'Ardoise', ['Craie', 'boîte'], 'Livre scolaire'] },
      { name: 'Services', items: [['Photocopie', 'page', false], ['Impression', 'page', false], ['Saisie de document', 'service', false], ['Reliure', 'service', false], ['Plastification', 'service', false]] },
    ],
  },
  {
    id: 'autre',
    label: 'Autre commerce',
    hint: 'Je commence avec une liste vide',
    icon: Store,
    categories: [],
  },
];

export function getPreset(id: string | undefined | null): BusinessPreset | undefined {
  return BUSINESS_PRESETS.find(p => p.id === id);
}

export function normalizeItem(item: PresetItem): { name: string; unit: string; trackStock: boolean } {
  if (typeof item === 'string') return { name: item, unit: 'pièce', trackStock: true };
  return { name: item[0], unit: item[1] ?? 'pièce', trackStock: item[2] ?? true };
}

/**
 * Dépenses et fournisseurs courants par métier : proposés en un geste (jamais créés d'office).
 * Les dépenses de base (électricité, loyer, salaires, transport) existent déjà pour tout le monde.
 */
export const PRESET_EXTRAS: Record<string, { expenses: string[]; suppliers: string[] }> = {
  epicerie: {
    expenses: ['Sacs et emballages', 'Taxe du marché', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Grossiste (riz, sucre, huile)', 'Grossiste boissons', 'Fournisseur d\'eau en sachet', 'Fournisseur savon et lessive'],
  },
  electronique: {
    expenses: ['Pièces de réparation', 'Recharge internet', 'Taxe du marché', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Grossiste téléphones', 'Grossiste accessoires', 'Fournisseur pièces détachées', 'Fournisseur énergie solaire'],
  },
  vetements: {
    expenses: ['Couture et retouches', 'Transport de marchandise', 'Taxe du marché', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Grossiste pagnes', 'Grossiste vêtements', 'Fournisseur chaussures', 'Couturier ou tailleur'],
  },
  restaurant: {
    expenses: ['Gaz et charbon', 'Marché du jour', 'Eau potable', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Boucher', 'Vendeuse de légumes', 'Vendeur de poisson', 'Grossiste boissons', 'Livreur de gaz'],
  },
  fastfood: {
    expenses: ['Gaz et charbon', 'Huile de friture', 'Emballages et serviettes', 'Livraison', 'Crédit téléphone'],
    suppliers: ['Boucher ou volailler', 'Boulanger (pain)', 'Grossiste boissons', 'Fournisseur d\'emballages', 'Livreur de gaz'],
  },
  depot: {
    expenses: ['Glace', 'Casiers et consignes', 'Transport de marchandise', 'Taxe du marché', 'Gardiennage'],
    suppliers: ['Brasserie ou distributeur', 'Fournisseur de glace', 'Grossiste boissons', 'Fournisseur de sachets'],
  },
  quincaillerie: {
    expenses: ['Transport de marchandise', 'Taxe du marché', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Grossiste ciment', 'Fournisseur fer et tôles', 'Grossiste peinture', 'Fournisseur plomberie et électricité'],
  },
  beaute: {
    expenses: ['Produits pour les soins', 'Eau et électricité du salon', 'Formation', 'Gardiennage', 'Crédit téléphone'],
    suppliers: ['Fournisseur cosmétiques', 'Fournisseur mèches et perruques', 'Fournisseur produits de coiffure', 'Grossiste parfums'],
  },
  boulangerie: {
    expenses: ['Farine et levure', 'Bois ou gaz du four', 'Sacs à pain', 'Livraison', 'Eau et électricité'],
    suppliers: ['Grossiste farine', 'Fournisseur de levure', 'Fournisseur sucre et huile', 'Livreur de gaz ou de bois'],
  },
  papeterie: {
    expenses: ['Papier et encre', 'Entretien des machines', 'Taxe du marché', 'Crédit téléphone'],
    suppliers: ['Grossiste papeterie', 'Fournisseur cartouches d\'encre', 'Librairie scolaire', 'Fournisseur cahiers'],
  },
  autre: {
    expenses: ['Taxe du marché', 'Gardiennage', 'Crédit téléphone', 'Transport de marchandise'],
    suppliers: ['Fournisseur principal', 'Grossiste', 'Livreur'],
  },
};

export function getPresetExtras(businessType: string | undefined | null) {
  return PRESET_EXTRAS[businessType ?? ''] ?? PRESET_EXTRAS.autre;
}
