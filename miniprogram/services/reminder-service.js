const {formatDate}=require('../utils/date')
const DEFAULT_PREFERENCE=Object.freeze({enabled:false,time:'21:30',skipIfRecordedToday:true,lastShownDate:null,createdAt:null,updatedAt:null})
function validTime(value){return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)}
function createReminderService(repository,transactionService,dependencies={}){const now=dependencies.now||(()=>new Date())
 function getPreference(){const stored=repository.getPreference()||{};return{enabled:Boolean(stored.enabled),time:validTime(stored.time)?stored.time:DEFAULT_PREFERENCE.time,skipIfRecordedToday:stored.skipIfRecordedToday!==false,lastShownDate:stored.lastShownDate||null,createdAt:stored.createdAt||null,updatedAt:stored.updatedAt||null}}
 function save(changes){if(changes.time!==undefined&&!validTime(changes.time))throw new Error('提醒时间无效');const old=getPreference(),stamp=now().toISOString(),next={...old,...changes,createdAt:old.createdAt||stamp,updatedAt:stamp};repository.savePreference(next);return next}
 function shouldShow(date=now()){const p=getPreference(),localDate=formatDate(date),clock=`${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;if(!p.enabled||clock<p.time||p.lastShownDate===localDate)return false;if(p.skipIfRecordedToday&&transactionService.getTransactionsByDay(date).length)return false;return true}
 function consume(date=now()){if(!shouldShow(date))return false;save({lastShownDate:formatDate(date)});return true}
 return{getPreference,save,shouldShow,consume,validTime}
}
module.exports={createReminderService,DEFAULT_PREFERENCE,validTime}
