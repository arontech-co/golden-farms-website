/**
 * Typical uses of each material. These describe common agricultural uses only;
 * suitability for a specific buyer is always discussed before supply.
 */
export const APPLICATIONS = [
  { name: 'Dairy farming', note: 'Feed and roughage for dairy herds', products: ['corn-silage', 'wheat-straw', 'paddy-straw'] },
  { name: 'Cattle feeding', note: 'Part of cattle feeding programmes', products: ['corn-silage', 'wheat-straw', 'paddy-straw'] },
  { name: 'Livestock forage & roughage', note: 'Forage and dry roughage for livestock', products: ['corn-silage', 'wheat-straw', 'paddy-straw'] },
  { name: 'Animal bedding', note: 'Bedding material for animal housing', products: ['wheat-straw', 'paddy-straw'] },
  { name: 'Agricultural applications', note: 'Mulching and other on-farm uses', products: ['wheat-straw', 'paddy-straw'] },
  { name: 'Composting', note: 'Carbon-rich input for compost', products: ['wheat-straw', 'paddy-straw'] },
  { name: 'Mushroom cultivation', note: 'Growing substrate', products: ['wheat-straw', 'paddy-straw'] },
  { name: 'Biomass & industrial uses', note: 'Where buyers process crop residue', products: ['wheat-straw', 'paddy-straw'] },
] as const
