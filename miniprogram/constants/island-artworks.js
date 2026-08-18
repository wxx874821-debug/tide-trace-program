const TRAITS = Object.freeze(['quietness','exploration','warmth','growth','mobility','home'])
const VISUAL_STYLE = 'watercolor-storybook'
const AVAILABLE_ARTWORK_IDS = new Set([
  'stage0_tide_default_01',
  'stage1_trace_default_01',
  'stage2_shore_default_01',
  'stage3_balanced_01',
  'stage3_quietness_01',
  'stage3_warmth_01',
  'stage3_home_01'
])
function artwork(id, stage, trait, filename, description) {
  return Object.freeze({ id, stage, trait, path: `/assets/island/scenes/stage-${stage}/${filename}`, available: AVAILABLE_ARTWORK_IDS.has(id), version: 1, aspectRatio: '4:3', visualStyle: VISUAL_STYLE, description })
}
const ISLAND_ARTWORK_MANIFEST = Object.freeze([
  artwork('stage0_tide_default_01',0,'default','tide_default.png','潮水与远处模糊痕迹'),
  artwork('stage1_trace_default_01',1,'default','trace_default.png','小沙洲、潮痕与少量嫩草'),
  artwork('stage2_shore_default_01',2,'default','shore_default.png','较完整岸线、植物与浅小径'),
  ...[3,4].flatMap(stage => TRAITS.concat(['balanced','default']).map(trait => artwork(`stage${stage}_${trait}_01`,stage,trait,`${trait}.png`,`${stage === 3 ? '居' : '汐迹'}阶段的 ${trait} 完整场景`)))
])
module.exports = { TRAITS, VISUAL_STYLE, ISLAND_ARTWORK_MANIFEST }
