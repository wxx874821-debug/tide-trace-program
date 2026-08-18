# Current Production Setup

This release does not require CloudBase, cloud hosting, cloud functions, a cloud database, an email provider, SMTP credentials, or a WeChat subscription-message template.

Before release:

1. Replace `touristappid` in `project.config.json` with the production Mini Program AppID.
2. Replace `your-feedback-email@example.com` in `miniprogram/constants/feedback.js` with a dedicated project support address.
3. Verify “我的 → 意见反馈 → 复制邮箱” on iOS and Android WeChat.
4. Verify the copied value is the dedicated project support address.
5. Verify the local reminder before and after its configured time.
6. Verify it appears at most once per local date.
7. Verify recording either income or expense suppresses it when the skip switch is enabled.
8. Verify 23:59 → 00:00 allows the new day to be evaluated.
9. Verify no screen claims a system notification will be sent after the mini program closes.

If remote reminders are introduced later, consult current WeChat subscription-message documentation and add a separately reviewed backend. Do not enable old CloudBase code from source history.
