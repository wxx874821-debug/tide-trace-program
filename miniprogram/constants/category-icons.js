const ICON_ROOT = '/assets/category-icons/'

const CATEGORY_ICON_REGISTRY = Object.freeze({
  utensils: 'utensils.png', bus: 'bus.png', shopping: 'shopping-bag.png', music: 'music.png',
  book: 'book-open.png', house: 'house.png', medical: 'cross.png', luggage: 'luggage.png',
  laptop: 'laptop.png', health: 'heart-pulse.png', sparkles: 'sparkles.png', wallet: 'wallet-cards.png',
  work: 'briefcase-business.png', gift: 'gift.png', bonus: 'badge-dollar-sign.png', refund: 'rotate-ccw.png',
  investment: 'chart-no-axes-combined.png', coffee: 'coffee.png', car: 'car.png', train: 'train-front.png',
  plane: 'plane.png', game: 'gamepad-2.png', film: 'film.png', fitness: 'dumbbell.png', pill: 'pill.png',
  stethoscope: 'stethoscope.png', phone: 'smartphone.png', camera: 'camera.png', pet: 'paw-print.png',
  baby: 'baby.png', clothing: 'shirt.png', flower: 'flower-2.png', tree: 'tree-pine.png', map: 'map.png',
  route: 'route.png', sailboat: 'sailboat.png'
})

const CATEGORY_ICON_OPTIONS = Object.freeze(Object.keys(CATEGORY_ICON_REGISTRY).map(key => ({
  key, path: `${ICON_ROOT}${CATEGORY_ICON_REGISTRY[key]}`
})))

const DEFAULT_ICON_BY_NAME = Object.freeze({
  '餐饮': 'utensils', '交通': 'bus', '购物': 'shopping', '娱乐': 'music', '学习': 'book', '住房': 'house',
  '医疗': 'medical', '旅行': 'luggage', '数码': 'laptop', '健康': 'health', '其他': 'sparkles',
  '工资': 'wallet', '兼职': 'work', '奖金': 'bonus', '红包': 'gift', '退款': 'refund',
  '投资收益': 'investment', '其他收入': 'sparkles'
})

function normalizeIconKey(key) { return CATEGORY_ICON_REGISTRY[key] ? key : 'sparkles' }
function resolveCategoryIcon(key) { return `${ICON_ROOT}${CATEGORY_ICON_REGISTRY[normalizeIconKey(key)]}` }
function defaultIconKeyForName(name) { return DEFAULT_ICON_BY_NAME[name] || 'sparkles' }
function decorateCategoryIcon(category) {
  const iconKey = normalizeIconKey(category && category.iconKey)
  return { ...category, iconKey, iconPath: resolveCategoryIcon(iconKey) }
}

module.exports = { CATEGORY_ICON_REGISTRY, CATEGORY_ICON_OPTIONS, DEFAULT_ICON_BY_NAME, normalizeIconKey, resolveCategoryIcon, defaultIconKeyForName, decorateCategoryIcon }
