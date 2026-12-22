# Monthly big news for buyers

One file per month: `YYYY-MM.json`. The email script sends it to buyers whose property is in a listed community, once each, only when `"approved": true`.

```json
{ "ym": "2027-01", "approved": false, "subject": "📰 Big news for your community",
  "intro": "One line before the news.",
  "items": [ { "comm": "Dubai South", "match": ["Dubai South", "Emaar South", "Golf Trails"], "title": "…", "body": "…", "src": "Dubai Media Office, 12 Jan 2027" } ] }
```

`match`: names that count as this community (projects inside it). Only positive, major, sourced news. No buyer names or personal data here: this repo is public.
