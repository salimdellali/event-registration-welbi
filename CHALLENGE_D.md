# Challenge D Solution

## The Problem

The "Recent Events" section is currently displaying the first 5 events in the database instead of the most recent 5 events that have occurred. Users expect to see the latest events they've attended or that have recently happened, but instead they're seeing old events from when the system was first set up.

## 1. Locate the issue
- The issue is in the file `apps/graphql/src/schema/index.ts`, inside the `builder.queryType()` at the `events` query field
- the `EventsQuery` query documents is what fetches the events and displays those on the frontend

## 2. Identify the Logic Error
Currently, the `events` query field does a generic `SELECT * FROM events` so as a result it always grabs the rows from the beginning of the table, and since old events have been inserted first, that's why we always get old events

### 2.2 what does "Recent Event" mean
The table `events` has a column `end_time`, so:
- in plain english: a recent event is an event which has the `end_time` as close as possible to the current date and time, and the `end_time` is **before** the current date and time
- in pseudo-code: 
  - get all events that satisfy `event.end_time <= now`
  - order them by `end_time` in descending order (so recent first)
  - return the desired `limit` (in our case it is `5`)

### 3. Fix the query

### 3.1 Observation
The `events` query field is used in 2 places:
- to fetch events to display in the side nav (`EventsQuery` in `apps/frontend/src/routes/index.tsx`)
- to fetch events to display in the calendar (`CalendarEventsQuery` in `apps/frontend/src/routes/index.tsx`)

### 3.2 The fix
- so in order to solve this, we should create a new query field `recentEvents` and wire it to the frontend
- I decided to keep the `events` query field in case we need to fetch all events later on.
- I created a new query field `recentEvents` that does prety much the same thing as `events` with an additional filtering and ordering

```typescript
recentEvents: t.field({
  type: [EventType],
  args: {
    limit: t.arg.int({ required: false, defaultValue: 50 }),
    offset: t.arg.int({ required: false, defaultValue: 0 }),
  },
  resolve: async (_, args, ctx) => {
    const { limit = 50, offset = 0 } = args;
    const limitNumber = limit ?? 50;
    const offsetNumber = offset ?? 0;
    
    const nowInSeconds = Date.now() / 1000; // added this

    // Get events that have already ended, sorted by endTime (most recent first)
    const events = await ctx.db
      .select()
      .from(dbSchema.events)
      .where(lte(dbSchema.events.endTime, nowInSeconds)) // added this filter
      .orderBy(desc(dbSchema.events.endTime)) // added this ordering
      .limit(limitNumber)
      .offset(offsetNumber);

    return events;
  },
}),
```

- on the frontend, I replaced the `EventsQuery` with `RecentEventsQuery` for the side bar to consume and display recent events. while keeping the `CalendarEventsQuery` as is