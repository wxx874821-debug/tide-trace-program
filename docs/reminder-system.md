# Local Accounting Reminder

The current reminder is an in-app reminder only. It cannot notify the user after WeChat or the mini program has been closed.

`ReminderPreference` is stored inside the existing local root store:

- `enabled`, default `false`
- `time`, default `21:30`
- `skipIfRecordedToday`, default `true`
- `lastShownDate`, local `YYYY-MM-DD`
- `createdAt`
- `updatedAt`

When Home opens, the reminder appears only when enabled, local time has reached the selected time, it has not appeared on the same local date, and—when skip is enabled—there is no transaction today. Showing the card immediately persists `lastShownDate`, so the same day cannot show it twice. Local date formatting is used instead of UTC truncation.

There are no timers, subscription messages, cloud schedulers, remote notification claims, or cloud activity synchronization.

## Future Remote Reminder

A future opt-in upgrade may add WeChat Subscribe Message plus a Cloud Scheduler. That upgrade should add a separate remote-reminder gateway and server-side preference/activity stores. It must not change local Transaction storage, and the local in-app reminder should remain a fallback.
