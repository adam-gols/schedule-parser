# Kahuna Events → Airtable field mapping

Target table: **`ScheduleScout`** (`AIRTABLE_TABLE_NAME`). Schedule rows upsert by
**`Game ID`** (`externalMapping.externalId`).

## Excluded (not from Kahuna)

| Airtable column |
|-----------------|
| Name |
| Event Name |
| All Streams |
| Channel ID |
| Time Zone |
| Scheduled End Time |
| ACTUAL START TIME |
| ACTUAL END TIME |
| AGE GROUP |

## Mapped fields

| Airtable column | Kahuna source | Notes |
|-----------------|---------------|-------|
| Stream Date | `match.date` | UTC → local date (`YYYY-MM-DD`) using `date_tz` |
| Scheduled Start Time | `match.date` | UTC → local → `h:mm AM/PM` |
| Site Name | `match.location.value.name` | Blank if `location` is null |
| Game ID | `match.externalMapping.externalId` | Upsert key |
| TEAM 1 | `match.team1.name` | |
| TEAM 2 | `match.team2.name` | |
| TEAM 1 SCORE | `match.team1Score` | Sent as **text** |
| TEAM 2 SCORE | `match.team2Score` | Sent as **text** |
| DIVISION | `match.tags[]` | Tag whose `tagList` = competition Divisions list ID |
| **SCHEDULE NOTES** | **`match.displayMetadata`** | Entry where `key === "Comments"` → `value` |
| Status | `match.status` | `scheduled`→Scheduled, `in_progress`→Live, `completed`→Final |

### Schedule Notes extraction

```ts
const scheduleNotes =
  match.displayMetadata?.find((item) => item.key === 'Comments')?.value ?? '';
```

Include `select[displayMetadata]=true` on match fetches.

## Reference

- [kahuna-events-api.md](./kahuna-events-api.md)
- [samples/airtable-schedule-example.csv](./samples/airtable-schedule-example.csv)
