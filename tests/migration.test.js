const test = require('node:test')
const assert = require('node:assert/strict')
const { migrateRoot } = require('../miniprogram/storage/migrations')
const { CURRENT_SCHEMA_VERSION } = require('../miniprogram/constants/storage')

test('0 → 当前版本迁移保留已有交易和分类', () => {
  const legacy = {
    schemaVersion: 0,
    data: { transactions: [{ id: 'txn_old' }], categories: [{ id: 'cat_old' }] }
  }
  const migrated = migrateRoot(legacy)
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION)
  assert.deepEqual(migrated.data.transactions, legacy.data.transactions)
  assert.equal(migrated.data.categories[0].id, legacy.data.categories[0].id)
  assert.equal(migrated.data.metadata.defaultCategoriesInitialized, false)
  assert.equal(migrated.data.categories[0].isArchived, false)
  assert.equal(migrated.data.categories[0].archivedAt, null)
  assert.deepEqual(migrated.data.budgets, [])
  assert.equal(migrated.data.islandDailyState, null)
})

test('1 → 2 为分类补充归档字段且不丢失用户数据', () => {
  const root = { schemaVersion: 1, data: { transactions: [{ id: 'txn_1' }], categories: [{ id: 'cat_1', name: '咖啡' }], metadata: { defaultCategoriesInitialized: true } } }
  const migrated = migrateRoot(root)
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION)
  assert.deepEqual(migrated.data.transactions, root.data.transactions)
  assert.equal(migrated.data.categories[0].id, 'cat_1')
  assert.equal(migrated.data.categories[0].isArchived, false)
  assert.equal(migrated.data.categories[0].iconKey, 'sparkles')
})

test('2 → 3 只增加 budgets 并完整保留现有数据', () => {
  const root = { schemaVersion: 2, data: { transactions: [{ id: 'txn', paymentMethod: 'wechat' }], categories: [{ id: 'cat', isArchived: true, archivedAt: '2026-01-01' }], metadata: { defaultCategoriesInitialized: true } } }
  const migrated = migrateRoot(root)
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION)
  assert.deepEqual(migrated.data.transactions, root.data.transactions)
  assert.equal(migrated.data.categories[0].id, root.data.categories[0].id)
  assert.equal(migrated.data.metadata.defaultCategoriesInitialized, root.data.metadata.defaultCategoriesInitialized)
  assert.equal(migrated.data.metadata.islandIdentitySeed, null)
  assert.deepEqual(migrated.data.budgets, [])
  assert.deepEqual(migrateRoot(migrated), migrated)
})

test('3 → 4 只增加 IslandDailyState 与稳定身份槽', () => {
  const root = { schemaVersion: 3, data: { transactions:[{id:'t'}], categories:[{id:'c',isArchived:false,archivedAt:null}], budgets:[{id:'b'}], metadata:{defaultCategoriesInitialized:true} } }
  const migrated = migrateRoot(root)
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION)
  assert.deepEqual(migrated.data.transactions, root.data.transactions)
  assert.equal(migrated.data.categories[0].id, root.data.categories[0].id)
  assert.deepEqual(migrated.data.budgets, root.data.budgets)
  assert.equal(migrated.data.islandDailyState, null)
  assert.equal(migrated.data.metadata.islandIdentitySeed, null)
})

test('4 → 5 增加 iconKey、Review 与月度岛屿快照且保留历史状态', () => {
  const islandDailyState={date:'2026-08-01',artworkSelection:{artworkId:'stage1_trace_default_01'}}
  const root={schemaVersion:4,data:{transactions:[{id:'t'}],categories:[{id:'c',name:'餐饮',isArchived:true,archivedAt:'2026-01-01'}],budgets:[{id:'b'}],islandDailyState,metadata:{defaultCategoriesInitialized:true,islandIdentitySeed:'island-1'}}}
  const migrated=migrateRoot(root)
  assert.equal(migrated.schemaVersion,CURRENT_SCHEMA_VERSION)
  assert.equal(migrated.data.categories[0].iconKey,'utensils')
  assert.deepEqual(migrated.data.transactions,root.data.transactions)
  assert.deepEqual(migrated.data.budgets,root.data.budgets)
  assert.deepEqual(migrated.data.islandDailyState,islandDailyState)
  assert.deepEqual(migrated.data.reviews,[])
  assert.deepEqual(migrated.data.monthlyIslandSnapshots,[])
})

test('拒绝未来版本和损坏版本', () => {
  assert.throws(() => migrateRoot({ schemaVersion: CURRENT_SCHEMA_VERSION + 1, data: {} }), error => error.code === 'MIGRATION_ERROR')
  assert.throws(() => migrateRoot({ data: {} }), error => error.code === 'DATA_CORRUPTED')
})

test('5 → 6 增加本地提醒偏好且保留账单',()=>{
 const root={schemaVersion:5,data:{transactions:[{id:'t',amount:100}],categories:[],budgets:[],reviews:[],monthlyIslandSnapshots:[],islandDailyState:null,metadata:{defaultCategoriesInitialized:true,islandIdentitySeed:null}}}
 const migrated=migrateRoot(root)
 assert.equal(migrated.schemaVersion,CURRENT_SCHEMA_VERSION)
 assert.deepEqual(migrated.data.transactions,root.data.transactions)
 assert.equal(migrated.data.reminderPreference,null)
})
