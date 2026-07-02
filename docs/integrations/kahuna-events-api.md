# Kahuna Events — Matches API for Partners

This guide shows how to pull match data out of Kahuna Events using the public
**Payload REST API**. It walks through three calls:

1. Find the **tenant** (the organization that owns the competitions).
2. List the **competitions** for that tenant.
3. List the **matches** in a competition, with each match's **two team names**
   and **venue name**.

All examples use real data from the **2026 Newport Sailors Cup**.

> **Note:** This is the Payload CMS REST API (`/api/<collection>`). It is a
> separate interface from the internal client-controller API and is the correct
> one for read-only partner integrations.

---

## Base URL

```
https://www.kahunaevents.com/api
```

Reads on **tenants**, **competitions**, **matches**, **teams**, and **venues**
are read-only over plain `GET` requests. Every example below works as-is.

---

## Query conventions

The Payload REST API takes everything as query-string parameters:

| Parameter | Purpose | Example |
|-----------|---------|---------|
| `where[field][operator]=value` | Filter | `where[title][equals]=2026 NEWPORT SAILORS CUP` |
| `depth` | How many relationship levels to resolve (0 = IDs only) | `depth=1` |
| `select[field]=true` | Return only these fields (keeps responses small) | `select[date]=true` |
| `populate[collection][field]=true` | Limit which fields of *related* docs come back | `populate[teams][name]=true` |
| `sort` | Sort by field (prefix `-` for descending) | `sort=date` |
| `limit` / `page` | Page size and page number | `limit=100&page=2` |

Common `where` operators: `equals`, `not_equals`, `like` (case-insensitive
substring), `in`, `greater_than`, `less_than`, `greater_than_equal`,
`less_than_equal`.

The combination of `select` (trim the match's own fields) and `populate` (trim
the related team/venue fields) is what keeps the responses below tidy.

---

## Step 1 — Find the tenant

Look the tenant up by name to get its `id`. (For Kahuna Events, the tenant is
literally named **"Kahuna Events"**.)

```bash
curl -s -G 'https://www.kahunaevents.com/api/tenants' \
  --data-urlencode 'where[name][equals]=Kahuna Events' \
  --data-urlencode 'depth=0' \
  --data-urlencode 'select[name]=true'
```

```json
{
  "docs": [
    {
      "name": "Kahuna Events",
      "id": "67f01cd23d3c58d621ca2231"
    }
  ],
  "totalDocs": 1,
  "page": 1,
  "totalPages": 1,
  "hasNextPage": false
}
```

Keep the tenant `id` — `67f01cd23d3c58d621ca2231` — for the next step.

---

## Step 2 — List competitions for the tenant

Filter competitions by `tenant`. Here we sort by `startDate` descending
(`sort=-startDate`) and take `limit=4` to get the **four most recent events**:

```bash
curl -s -G 'https://www.kahunaevents.com/api/competitions' \
  --data-urlencode 'where[tenant][equals]=67f01cd23d3c58d621ca2231' \
  --data-urlencode 'depth=0' \
  --data-urlencode 'sort=-startDate' \
  --data-urlencode 'limit=4' \
  --data-urlencode 'select[title]=true' \
  --data-urlencode 'select[startDate]=true' \
  --data-urlencode 'select[endDate]=true'
```

```json
{
  "docs": [
    {
      "title": "2026 ANTIWAVE SUMMER CHAMPIONSHIPS",
      "startDate": "2026-07-11T00:00:00.000Z",
      "endDate": "2026-07-12T00:00:00.000Z",
      "id": "6a025a2e93702aeff3fba2d6"
    },
    {
      "title": "2026 SOPAC NJO OLDER QUALS FOR SESSION 1 OR SESSION 2",
      "startDate": "2026-06-12T00:00:00.000Z",
      "endDate": "2026-06-14T00:00:00.000Z",
      "id": "69f13de03e900e240797d9d6"
    },
    {
      "title": "2026 NEWPORT SAILORS CUP",
      "startDate": "2026-05-16T00:00:00.000Z",
      "endDate": "2026-05-17T00:00:00.000Z",
      "id": "69efc6a3fedb00a073e60346"
    },
    {
      "title": "17TH ANNUAL K7 CUP",
      "startDate": "2026-04-18T00:00:00.000Z",
      "endDate": "2026-04-19T00:00:00.000Z",
      "id": "6994bd2b6767b97b31900a63"
    }
  ],
  "totalDocs": 22,
  "page": 1,
  "totalPages": 6,
  "hasNextPage": true
}
```

`totalDocs` (22) is the full count of the tenant's competitions; raise `limit`
or page through to see them all.

The competition we want is **2026 NEWPORT SAILORS CUP**, id
`69efc6a3fedb00a073e60346`.

---

## Step 3 — List matches with team names and venue

Query the `matches` collection filtered by `competition`. The fields we care
about:

- `team1`, `team2` — relationships to **teams** (each team has a `name`)
- `location` — a polymorphic relationship to **venues** (or **subvenues**); the
  resolved object lives under `location.value` and has a `name`
- `date` — match date/time in UTC (ISO 8601)
- `tags` — an array of **tags** (each has a `name` and the `tagList` it belongs
  to). We apply a few tags per match; the one you usually want is the
  **division** (from the competition's `Divisions` tag list). See
  [Finding a match's division](#finding-a-matchs-division)
- `externalMapping.externalId` — the schedule **game number/code** (e.g.
  `10B01`), useful as a human-readable cross-reference
- `displayMetadata` — key/value pairs; **`Comments`** holds bracket/placement
  notes (e.g. `W/L E1/E4`, `A bracket A1,A3`). Mapped to Airtable **SCHEDULE
  NOTES** — see [kahuna-airtable-mapping.md](./kahuna-airtable-mapping.md)

We use:

- `depth=1` so `team1`, `team2`, and `location` are resolved into objects
  instead of bare IDs,
- `select[...]` to return only `date`, `team1`, `team2`, `location`,
- `populate[teams][name]=true` and `populate[venues][name]=true` so the nested
  team and venue objects come back as just `{ name, id }`.

```bash
curl -s -G 'https://www.kahunaevents.com/api/matches' \
  --data-urlencode 'where[competition][equals]=69efc6a3fedb00a073e60346' \
  --data-urlencode 'depth=1' \
  --data-urlencode 'sort=date' \
  --data-urlencode 'limit=2' \
  --data-urlencode 'select[date]=true' \
  --data-urlencode 'select[team1]=true' \
  --data-urlencode 'select[team2]=true' \
  --data-urlencode 'select[location]=true' \
  --data-urlencode 'select[tags]=true' \
  --data-urlencode 'select[externalMapping]=true' \
  --data-urlencode 'select[displayMetadata]=true' \
  --data-urlencode 'populate[teams][name]=true' \
  --data-urlencode 'populate[venues][name]=true' \
  --data-urlencode 'populate[subvenues][name]=true' \
  --data-urlencode 'populate[tags][name]=true' \
  --data-urlencode 'populate[tags][tagList]=true'
```

```json
{
  "docs": [
    {
      "team1": { "name": "SAN CLEMENTE RED", "id": "69fe53ccc000ba650b91ed41" },
      "team2": { "name": "SC ELITE", "id": "69fe53cec000ba650b91ed5f" },
      "date": "2026-05-16T14:00:00.000Z",
      "location": {
        "relationTo": "venues",
        "value": { "name": "EL TORO HS 1", "id": "693c45a58be13a603e50a76a" }
      },
      "tags": [
        { "name": "10U_BOYS", "tagList": "697ba672e7a418b209150329", "id": "69fe53c9c000ba650b91ed08" },
        { "name": "2026-05-16", "tagList": "6a025c0bc550c3a92f2be8de", "id": "6a025c0bc550c3a92f2be8e2" }
      ],
      "externalMapping": {
        "provider": "kahuna-events",
        "externalId": "10B01"
      },
      "displayMetadata": [
        { "key": "Game ID", "value": "10B01" },
        { "key": "Comments", "value": "1st/2ndB" }
      ],
      "id": "6a025c0cc550c3a92f2be8ee"
    },
    {
      "team1": { "name": "ROSE BOWL RED", "id": "69fe53c1c000ba650b91ec7f" },
      "team2": { "name": "CMAC", "id": "69fe53b8c000ba650b91ebe9" },
      "date": "2026-05-16T14:00:00.000Z",
      "location": {
        "relationTo": "venues",
        "value": { "name": "EL TORO HS 2", "id": "693c457e8be13a603e50a519" }
      },
      "tags": [
        { "name": "10U_COED", "tagList": "697ba672e7a418b209150329", "id": "69fe53b6c000ba650b91ebbf" },
        { "name": "2026-05-16", "tagList": "6a025c0bc550c3a92f2be8de", "id": "6a025c07c550c3a92f2be80b" }
      ],
      "externalMapping": {
        "provider": "kahuna-events",
        "externalId": "10C17"
      },
      "displayMetadata": [
        { "key": "Game ID", "value": "10C17" },
        { "key": "Comments", "value": "A bracket A1,A3" }
      ],
      "id": "6a025c08c550c3a92f2be817"
    }
  ],
  "totalDocs": 368,
  "limit": 2,
  "page": 1,
  "totalPages": 184,
  "hasNextPage": true,
  "nextPage": 2
}
```

> **Note (as of 2026-06-03):** The API only returns **canonical matches** —
> matches whose `team1` and `team2` are real, registered teams in the
> competition. We do **not** currently support placeholder/bracket matchups such
> as "Winner of Game 1" vs "Loser of Game 2". A bracketed match becomes available
> through this API only once its teams are resolved to actual competition teams.

For each match you now have exactly what you asked for:

- **Kahuna Events match ID** → `id` (always returned, even without `select`)
- **Game number** → `externalMapping.externalId` (e.g. `10B01`)
- **Team 1 name** → `team1.name`
- **Team 2 name** → `team2.name`
- **Venue name** → `location.value.name`
- **Tags** → `tags[].name`, each with the `tags[].tagList` it belongs to. The
  **division** is the tag whose `tagList` is the competition's `Divisions` list —
  see [Finding a match's division](#finding-a-matchs-division) below
- (plus `date` for scheduling)

> There are two identifiers on each match, and they serve different purposes:
>
> - **`id`** (e.g. `6a025c0cc550c3a92f2be8ee`) — the Kahuna Events database
>   identifier. It is stable and globally unique, so use it as the
>   external/foreign key when storing or reconciling matches on your side. The
>   `team1.id`, `team2.id`, and `location.value.id` values are likewise the
>   Kahuna Events IDs for those teams and venues.
> - **`externalMapping.externalId`** (e.g. `10B01`) — the human-readable game
>   number/code from the source schedule. Handy for display and for matching
>   against printed brackets, but it is only unique *within* a competition, so
>   don't use it as a global key. When `provider` is `none`, no game number was
>   assigned.

### Reading the `location` field

`location` is polymorphic — a match can be played at a **venue** or a more
specific **subvenue** (e.g. a particular pool/court). Always read the name from
`location.value.name`, and check `location.relationTo` (`"venues"` or
`"subvenues"`) if you need to know which kind it is. The field is optional, so
`location` may be `null` for unscheduled matches.

### Finding a match's division

We apply **a few tags** to each match. They are not all the same kind — a match
typically carries a **division** tag plus one or more internal grouping tags
(for example a date-based `Match Groups` tag we use to organize the schedule).
Each tag reports which tag list it belongs to via `tags[].tagList` (an ID).

The tags you almost certainly care about are the **divisions**. Every
competition has a tag list named **`Divisions`** attached to it, and that list is
the source of truth for the division values. The recipe:

**1. Read the competition's tag lists** and find the one named `Divisions`:

```bash
curl -s -G 'https://www.kahunaevents.com/api/competitions/69efc6a3fedb00a073e60346' \
  --data-urlencode 'depth=1' \
  --data-urlencode 'select[title]=true' \
  --data-urlencode 'select[tagLists]=true' \
  --data-urlencode 'populate[tag-lists][name]=true'
```

```json
{
  "title": "2026 NEWPORT SAILORS CUP",
  "tagLists": [
    { "name": "Divisions", "id": "697ba672e7a418b209150329" }
  ],
  "id": "69efc6a3fedb00a073e60346"
}
```

That gives you the Divisions tag list ID: `697ba672e7a418b209150329`.

**2. (Optional) List the division values** in that tag list, e.g. to build a
filter UI:

```bash
curl -s -G 'https://www.kahunaevents.com/api/tags' \
  --data-urlencode 'where[tagList][equals]=697ba672e7a418b209150329' \
  --data-urlencode 'depth=0' \
  --data-urlencode 'sort=sortIndex' \
  --data-urlencode 'limit=100' \
  --data-urlencode 'select[name]=true'
```

This competition has 35 divisions: `10U_BOYS`, `10U_COED`, `12U_GIRLS`,
`14U_BOYS_GOLD`, `19U_GIRLS_PLATINUM`, … and so on.

**3. Pick the division off each match.** A match's division is simply the tag in
its `tags` array whose `tagList` equals the Divisions list ID. For the first
match above:

```json
"tags": [
  { "name": "10U_BOYS",   "tagList": "697ba672e7a418b209150329", ... },  ← Divisions  → division is 10U_BOYS
  { "name": "2026-05-16", "tagList": "6a025c0bc550c3a92f2be8de", ... }   ← internal Match Groups, ignore
]
```

So: keep the tag whose `tagList` matches the competition's `Divisions` list ID,
and that tag's `name` is the match's division. Any other tags are internal
grouping tags you can ignore.

---

## Pagination

This competition has **368 matches** (`totalDocs`), so you'll page through them.
Use a larger `limit` and increment `page` until `hasNextPage` is `false`:

```bash
curl -s -G 'https://www.kahunaevents.com/api/matches' \
  --data-urlencode 'where[competition][equals]=69efc6a3fedb00a073e60346' \
  --data-urlencode 'depth=1' \
  --data-urlencode 'sort=date' \
  --data-urlencode 'limit=100' \
  --data-urlencode 'page=1' \
  --data-urlencode 'select[date]=true' \
  --data-urlencode 'select[team1]=true' \
  --data-urlencode 'select[team2]=true' \
  --data-urlencode 'select[location]=true' \
  --data-urlencode 'select[tags]=true' \
  --data-urlencode 'select[externalMapping]=true' \
  --data-urlencode 'select[displayMetadata]=true' \
  --data-urlencode 'populate[teams][name]=true' \
  --data-urlencode 'populate[venues][name]=true' \
  --data-urlencode 'populate[subvenues][name]=true' \
  --data-urlencode 'populate[tags][name]=true' \
  --data-urlencode 'populate[tags][tagList]=true'
```

`limit` maxes out at 100 per page by default. Loop `page=1,2,3,…` while
`hasNextPage` is `true`.

---

## Optional: also fetch scores and status

If you want results as well as the schedule, add these to your `select`:

| Field | Meaning |
|-------|---------|
| `team1Score` / `team2Score` | Final/running scores (numbers, may be null) |
| `status` | `scheduled`, `in_progress`, `completed`, or `cancelled` |
| `title` | Optional match title/label |

Example: only **completed** matches —

```bash
curl -s -G 'https://www.kahunaevents.com/api/matches' \
  --data-urlencode 'where[competition][equals]=69efc6a3fedb00a073e60346' \
  --data-urlencode 'where[status][equals]=completed' \
  --data-urlencode 'depth=1' \
  --data-urlencode 'sort=date' \
  --data-urlencode 'select[date]=true' \
  --data-urlencode 'select[team1]=true' \
  --data-urlencode 'select[team2]=true' \
  --data-urlencode 'select[team1Score]=true' \
  --data-urlencode 'select[team2Score]=true' \
  --data-urlencode 'select[status]=true' \
  --data-urlencode 'select[location]=true' \
  --data-urlencode 'populate[teams][name]=true' \
  --data-urlencode 'populate[venues][name]=true'
```

---

## Quick reference

| Resource | Endpoint | Filter by tenant/competition |
|----------|----------|------------------------------|
| Tenants | `GET /api/tenants` | `where[name][equals]=...` |
| Competitions | `GET /api/competitions` | `where[tenant][equals]=<tenantId>` |
| Matches | `GET /api/matches` | `where[competition][equals]=<competitionId>` |
| Teams | `GET /api/teams` | `where[competition][equals]=<competitionId>` |
| Venues | `GET /api/venues` | `where[tenant][equals]=<tenantId>` |
| Tag lists | `GET /api/tag-lists` | `where[id][in]=<tagListIds>` |

**2026 Newport Sailors Cup reference IDs**

| Thing | ID |
|-------|-----|
| Tenant (`Kahuna Events`) | `67f01cd23d3c58d621ca2231` |
| Competition (`2026 NEWPORT SAILORS CUP`) | `69efc6a3fedb00a073e60346` |
</content>
</invoke>
