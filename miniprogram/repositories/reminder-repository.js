function createReminderRepository(rootStore){return{getPreference:()=>rootStore.read().data.reminderPreference,savePreference(value){rootStore.updateData(data=>({...data,reminderPreference:value}));return value}}}
module.exports={createReminderRepository}
