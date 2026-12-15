export const SEASONS = ['वसंत', 'ग्रीष्म', 'पतझड़', 'शीत'];

export const CROPS = {
  turnip: { id: 'turnip', name: 'शलजम', seedName: 'शलजम के बीज', seedPrice: 20, sellPrice: 60, daysToGrow: 3, xp: 12, color: 0xe8d5ff },
  potato: { id: 'potato', name: 'पहाड़ी आलू', seedName: 'आलू के बीज', seedPrice: 50, sellPrice: 140, daysToGrow: 4, xp: 22, color: 0xd4a373 },
  strawberry: { id: 'strawberry', name: 'रसीली स्ट्रॉबेरी', seedName: 'स्ट्रॉबेरी के बीज', seedPrice: 100, sellPrice: 280, daysToGrow: 5, xp: 38, color: 0xff4d6d },
  pumpkin: { id: 'pumpkin', name: 'शाही कद्दू', seedName: 'कद्दू के बीज', seedPrice: 120, sellPrice: 360, daysToGrow: 6, xp: 50, color: 0xff8c00 }
};

export const INITIAL_INVENTORY = [
  { id: 'hoe', name: 'कुदाल', type: 'tool', count: 1, icon: '⛏️' },
  { id: 'watering_can', name: 'फव्वारा', type: 'tool', count: 1, icon: '💧' },
  { id: 'scythe', name: 'दरांती', type: 'tool', count: 1, icon: '🌾' },
  { id: 'sword', name: 'इस्पात तलवार', type: 'weapon', count: 1, icon: '⚔️' },
  { id: 'seed_turnip', name: 'शलजम के बीज', type: 'seed', cropId: 'turnip', count: 8, icon: '🌱' },
  { id: 'seed_potato', name: 'आलू के बीज', type: 'seed', cropId: 'potato', count: 4, icon: '🥔' },
  null,
  null
];
