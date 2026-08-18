/* Development-only fixture generator. Usage: node scripts/generate-review-fixtures.js A */
const fs=require('node:fs'),path=require('node:path')
const key=(process.argv[2]||'A').toUpperCase()
const definitions={A:{days:3,mode:'stable'},B:{months:2,mode:'stable'},C:{months:6,mode:'stable'},D:{months:12,mode:'balanced'},E:{months:12,mode:'trait-shift'},F:{months:12,mode:'stable'}}
if(!definitions[key])throw new Error('Fixture must be A, B, C, D, E or F')
const definition=definitions[key],end=new Date('2026-07-28T12:00:00+08:00'),count=definition.days||definition.months*30,transactions=[]
for(let i=0;i<count;i+=definition.days?1:3){const date=new Date(end);date.setDate(end.getDate()-i);const shifted=definition.mode==='trait-shift'&&i<count/2;transactions.push({type:'expense',amount:1200+(i%7)*100,categoryRole:shifted?'travel':i%3===0?'food':'home',note:`PHASE 5B Fixture ${key}`,date:date.toISOString()})}
const output={fixture:key,description:definition,generatedAt:new Date().toISOString(),transactions,usage:'Map categoryRole to an active local category, then import through TransactionService in Development only.'}
const target=path.join(__dirname,`review-fixture-${key}.json`);fs.writeFileSync(target,JSON.stringify(output,null,2));console.log(target)
