const { calculateIslandProfile } = require('./island-profile-calculator')
const { resolveIslandVisual } = require('./island-visual-resolver')
const { formatDate } = require('../utils/date')

function createReviewMetricsService(transactionService,budgetService){
  function calculate(period){
    const start=new Date(`${period.startDate}T00:00:00`),end=new Date(`${period.endDate}T23:59:59.999`)
    const tx=transactionService.getTransactionsByDateRange(start,end), snapshot=transactionService.getDomainSnapshot()
    const categories=snapshot.categories.reduce((m,c)=>(m[c.id]=c,m),{}), expense=tx.filter(x=>x.type==='expense'),income=tx.filter(x=>x.type==='income')
    const totals={expense:expense.reduce((s,x)=>s+x.amount,0),income:income.reduce((s,x)=>s+x.amount,0)}; totals.balance=totals.income-totals.expense
    const categoryTotals={}; expense.forEach(x=>categoryTotals[x.categoryId]=(categoryTotals[x.categoryId]||0)+x.amount)
    const topCategories=Object.entries(categoryTotals).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,amount])=>({categoryId:id,name:(categories[id]||{}).name||'已归档分类',iconKey:(categories[id]||{}).iconKey||'sparkles',amount}))
    const activeDays=new Set(tx.map(x=>formatDate(x.date))).size
    const profile=calculateIslandProfile({transactions:snapshot.transactions.filter(x=>new Date(x.date)<=end),categories:snapshot.categories},end,budgetService.getAll())
    return { transactionCount:tx.length,...totals,activeDays,topCategories,budgetRhythm:profile.lifeSignals.budgetRhythm,formation:profile.formation,lifeTraits:profile.lifeTraits,dominantTraits:profile.dominantTraits,hasData:tx.length>0 }
  }
  return { calculate }
}
module.exports={createReviewMetricsService}
