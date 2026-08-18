const {FEEDBACK_EMAIL}=require('../../constants/feedback')
Page({data:{email:FEEDBACK_EMAIL},copyEmail(){wx.setClipboardData({data:FEEDBACK_EMAIL,success(){wx.showToast({title:'邮箱已复制',icon:'success'})}})}})
