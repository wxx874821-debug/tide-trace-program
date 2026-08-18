function compare(current,previous){ if(!previous||!previous.hasData)return {expenseDelta:null,incomeDelta:null}; return {expenseDelta:current.expense-previous.expense,incomeDelta:current.income-previous.income} }
function narrative(type,metrics,comparison,islandChanged){
  if(!metrics.hasData)return '这几天没有留下新的记录，岛也安静地保持着原来的样子。'
  const top=metrics.topCategories[0]&&metrics.topCategories[0].name
  const base=top?`这段时间，${top}在生活里留下了更多痕迹。`:'这段时间的生活记录得很轻。'
  if(islandChanged)return `${base} 岛也悄悄有了一点新的变化。`
  if(comparison&&comparison.expenseDelta>0)return `${base} 比上一段时间多了一些流动，岛仍保持着原来的样子。`
  return `${base} 岛安静地保持着原来的样子。`
}
module.exports={compare,narrative}
