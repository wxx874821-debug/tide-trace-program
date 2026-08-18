const ISLAND_ASSET_MANIFEST = Object.freeze([
  // ART PACK 001 V2 contract (TIDE / TRACE / SHORE). Kept unavailable until watercolor production lands.
  { id: 'world_sky_watercolor_01', path: '/assets/island/world/sky/world_sky_watercolor_01.webp', layer: 'background', stages: ['trace','shore','islet'], tags: ['v2','base'], anchor: { x: 0.5, y: 0 }, available: false },
  { id: 'world_water_calm_01', path: '/assets/island/world/water/world_water_calm_01.webp', layer: 'water', stages: ['trace','shore','islet'], tags: ['v2','base','ambient'], anchor: { x: 0.5, y: 1 }, available: false },
  { id: 'world_tide_trace_01', path: '/assets/island/world/shore/world_tide_trace_01.webp', layer: 'water', stages: ['trace'], tags: ['v2'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'world_sandbar_01', path: '/assets/island/world/shore/world_sandbar_01.webp', layer: 'terrain', stages: ['shore'], tags: ['v2'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'world_terrain_early_01', path: '/assets/island/world/terrain/world_terrain_early_01.webp', layer: 'terrain', stages: ['islet'], tags: ['v2'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'nature_grass_sparse_01', path: '/assets/island/nature/grass/nature_grass_sparse_01.webp', layer: 'vegetation', stages: ['shore','islet'], tags: ['v2','sparse'], anchor: { x: 0.5, y: 0.72 }, available: false },
  { id: 'nature_grass_soft_01', path: '/assets/island/nature/grass/nature_grass_soft_01.webp', layer: 'vegetation', stages: ['islet'], tags: ['v2','soft'], anchor: { x: 0.5, y: 0.72 }, available: false },
  { id: 'nature_rocks_01', path: '/assets/island/nature/rocks/nature_rocks_01.webp', layer: 'props', stages: ['shore','islet'], tags: ['v2'], anchor: { x: 0.5, y: 0.75 }, available: false },
  { id: 'nature_vegetation_sparse_01', path: '/assets/island/nature/shrubs/nature_vegetation_sparse_01.webp', layer: 'vegetation', stages: ['shore','islet'], tags: ['v2','sparse'], anchor: { x: 0.5, y: 0.70 }, available: false },
  { id: 'nature_vegetation_soft_01', path: '/assets/island/nature/shrubs/nature_vegetation_soft_01.webp', layer: 'vegetation', stages: ['islet'], tags: ['v2','soft'], anchor: { x: 0.5, y: 0.70 }, available: false },
  { id: 'life_path_early_01', path: '/assets/island/life/path/life_path_early_01.webp', layer: 'paths', stages: ['islet'], tags: ['v2','path'], anchor: { x: 0.5, y: 0.77 }, available: false },
  { id: 'ambience_tide_soft_01', path: '/assets/island/ambience/tide/ambience_tide_soft_01.webp', layer: 'effects', stages: ['trace','shore','islet'], tags: ['v2','ambient'], anchor: { x: 0.5, y: 0.78 }, available: false },
  { id: 'foreground_watercolor_01', path: '/assets/island/world/foreground/foreground_watercolor_01.webp', layer: 'foreground', stages: ['trace','shore','islet'], tags: ['v2'], anchor: { x: 0.5, y: 1 }, available: false },
  { id: 'preview_tide_shore_01', path: '/assets/island/preview/preview_tide_shore_01.webp', layer: 'preview', stages: ['trace','shore','islet'], tags: ['v2','preview'], anchor: { x: 0.5, y: 0.5 }, available: false },
  // Legacy Stage 3/4 contract remains available to the architecture but is outside ART PACK 001 V2.
  { id: 'background_storybook_01', path: '/assets/island/background/background_storybook_01.webp', layer: 'background', stages: ['trace','shore','islet','settled','lived_in'], tags: ['base'], anchor: { x: 0.5, y: 0 }, available: false },
  { id: 'water_calm_01', path: '/assets/island/water/water_calm_01.webp', layer: 'water', stages: ['trace','shore','islet','settled','lived_in'], tags: ['base','ambient'], anchor: { x: 0.5, y: 1 }, available: false },
  { id: 'terrain_shore_01', path: '/assets/island/terrain/terrain_shore_01.webp', layer: 'terrain', stages: ['shore'], tags: ['stage-1'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'terrain_islet_01', path: '/assets/island/terrain/terrain_islet_01.webp', layer: 'terrain', stages: ['islet'], tags: ['stage-2'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'terrain_settled_01', path: '/assets/island/terrain/terrain_settled_01.webp', layer: 'terrain', stages: ['settled','lived_in'], tags: ['stage-3','stage-4'], anchor: { x: 0.5, y: 0.76 }, available: false },
  { id: 'vegetation_sparse_01', path: '/assets/island/vegetation/vegetation_sparse_01.webp', layer: 'vegetation', stages: ['shore','islet','settled','lived_in'], tags: ['sparse'], anchor: { x: 0.5, y: 0.72 }, available: false },
  { id: 'vegetation_soft_01', path: '/assets/island/vegetation/vegetation_soft_01.webp', layer: 'vegetation', stages: ['islet','settled','lived_in'], tags: ['soft'], anchor: { x: 0.5, y: 0.72 }, available: false },
  { id: 'vegetation_lush_01', path: '/assets/island/vegetation/vegetation_lush_01.webp', layer: 'vegetation', stages: ['settled','lived_in'], tags: ['lush'], anchor: { x: 0.5, y: 0.72 }, available: false },
  { id: 'path_soft_01', path: '/assets/island/paths/path_soft_01.webp', layer: 'paths', stages: ['islet','settled','lived_in'], tags: ['path'], anchor: { x: 0.5, y: 0.77 }, available: false },
  { id: 'structure_life_01', path: '/assets/island/structures/structure_life_01.webp', layer: 'structures', stages: ['settled','lived_in'], tags: ['settlement-soft'], anchor: { x: 0.57, y: 0.61 }, available: false },
  { id: 'props_warm_light_01', path: '/assets/island/props/props_warm_light_01.webp', layer: 'props', stages: ['settled','lived_in'], tags: ['warm-light'], anchor: { x: 0.5, y: 0.68 }, available: false },
  { id: 'effects_ambient_01', path: '/assets/island/effects/effects_ambient_01.webp', layer: 'effects', stages: ['islet','settled','lived_in'], tags: ['ambient'], anchor: { x: 0.5, y: 0.5 }, available: false },
  { id: 'foreground_grass_01', path: '/assets/island/foreground/foreground_grass_01.webp', layer: 'foreground', stages: ['shore','islet','settled','lived_in'], tags: ['foreground'], anchor: { x: 0.5, y: 1 }, available: false },
  { id: 'preview_island_01', path: '/assets/island/preview/preview_island_01.webp', layer: 'preview', stages: ['shore','islet','settled','lived_in'], tags: ['preview'], anchor: { x: 0.5, y: 0.5 }, available: false }
])

module.exports = { ISLAND_ASSET_MANIFEST }
