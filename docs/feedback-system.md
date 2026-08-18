# Feedback Center

Current production feedback is deliberately zero-cost and local-only.

The public repository uses `your-feedback-email@example.com` as a privacy-safe placeholder and copies it with `wx.setClipboardData`. Before release, replace it in `miniprogram/constants/feedback.js` with a dedicated project support address. Users are encouraged to include a problem description, occurrence time, phone model, WeChat version, and screenshots in their email.

There is no feedback form, screenshot upload, database, cloud function, analytics event, SMTP integration, or transactional email provider. The mini program does not attempt `mailto:` or another URL Scheme because WeChat Mini Programs do not provide a reliable cross-platform official API for opening the system mail composer.

Future remote feedback may be introduced behind a new service boundary, but it must not replace the stable copy-email fallback.
