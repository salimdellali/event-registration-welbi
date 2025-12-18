import SchemaBuilder from '@pothos/core';
import { printSchema } from 'graphql';
import { eq, and, gte, lte, inArray, like, desc, asc, count } from 'drizzle-orm';
import * as dbSchema from '@testwelbi/drizzle';
import type { Context, User, Role } from '../types';

// Drizzle inferred types
type WellnessDimension = typeof dbSchema.wellnessDimensions.$inferSelect;
type Hobby = typeof dbSchema.hobbies.$inferSelect;
type Tag = typeof dbSchema.tags.$inferSelect;
type LevelOfCare = typeof dbSchema.levelsOfCare.$inferSelect;
type Facilitator = typeof dbSchema.facilitators.$inferSelect;
type Location = typeof dbSchema.locations.$inferSelect;
type EventSeries = typeof dbSchema.eventSeries.$inferSelect;
type RecurrencePattern = typeof dbSchema.recurrencePatterns.$inferSelect;
type Event = typeof dbSchema.events.$inferSelect;

// Event status enum values
type EventStatus = 'scheduled' | 'cancelled' | 'completed';
type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly';
type ParticipantStatus = 'registered' | 'attended' | 'no_show' | 'cancelled';

// Schema builder
export const builder = new SchemaBuilder<{
  Context: Context;
  Scalars: {
    DateTime: {
      Input: Date | string | number;
      Output: string;
    };
  };
}>({
  plugins: [],
});

// Scalar types
builder.scalarType('DateTime', {
  serialize: (date: unknown) => {
    if (date instanceof Date) {
      return date.toISOString();
    }
    if (typeof date === 'number') {
      return new Date(date * 1000).toISOString();
    }
    return String(date);
  },
  parseValue: (value) => {
    if (typeof value === 'string') {
      return new Date(value);
    }
    if (typeof value === 'number') {
      return new Date(value);
    }
    throw new Error('Invalid date format');
  },
});

// Helper function to convert timestamp to Date
function timestampToDate(timestamp: number | null): Date | null {
  return timestamp ? new Date(timestamp * 1000) : null;
}

// Enums
const EventStatus = builder.enumType('EventStatus', {
  values: ['scheduled', 'cancelled', 'completed'] as const,
});

const RecurrenceType = builder.enumType('RecurrenceType', {
  values: ['daily', 'weekly', 'monthly', 'yearly'] as const,
});

const ParticipantStatus = builder.enumType('ParticipantStatus', {
  values: ['registered', 'attended', 'no_show', 'cancelled'] as const,
});

const SortDirection = builder.enumType('SortDirection', {
  values: ['asc', 'desc'] as const,
});

const EventSortField = builder.enumType('EventSortField', {
  values: ['startTime', 'title', 'createdAt', 'currentParticipants'] as const,
});

// Input types
const EventFiltersInput = builder.inputType('EventFiltersInput', {
  fields: (t) => ({
    startDate: t.field({ type: 'DateTime', required: false }),
    endDate: t.field({ type: 'DateTime', required: false }),
    wellnessDimensionIds: t.stringList({ required: false }),
    hobbyIds: t.stringList({ required: false }),
    tagIds: t.stringList({ required: false }),
    levelOfCareIds: t.stringList({ required: false }),
    facilitatorIds: t.stringList({ required: false }),
    locationIds: t.stringList({ required: false }),
    seriesIds: t.stringList({ required: false }),
    status: t.field({ type: [EventStatus], required: false }),
    registrationRequired: t.boolean({ required: false }),
    hasAvailableSpots: t.boolean({ required: false }),
  }),
});

const EventSortInput = builder.inputType('EventSortInput', {
  fields: (t) => ({
    field: t.field({ type: EventSortField, required: true }),
    direction: t.field({ type: SortDirection, required: true }),
  }),
});

// Object types
const WellnessDimensionType = builder.objectRef<WellnessDimension>('WellnessDimension').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    description: t.exposeString('description', { nullable: true }),
    color: t.exposeString('color', { nullable: true }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const HobbyType = builder.objectRef<Hobby>('Hobby').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    description: t.exposeString('description', { nullable: true }),
    category: t.exposeString('category', { nullable: true }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const TagType = builder.objectRef<Tag>('Tag').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    color: t.exposeString('color', { nullable: true }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const LevelOfCareType = builder.objectRef<LevelOfCare>('LevelOfCare').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    description: t.exposeString('description', { nullable: true }),
    level: t.exposeInt('level'),
    requirements: t.stringList({ resolve: (obj) => Array.isArray(obj.requirements) ? obj.requirements : [] }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const FacilitatorType = builder.objectRef<Facilitator>('Facilitator').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    employeeId: t.exposeString('employeeId', { nullable: true }),
    firstName: t.exposeString('firstName'),
    lastName: t.exposeString('lastName'),
    fullName: t.string({ resolve: (obj) => `${obj.firstName} ${obj.lastName}` }),
    email: t.exposeString('email'),
    phone: t.exposeString('phone', { nullable: true }),
    department: t.exposeString('department', { nullable: true }),
    position: t.exposeString('position', { nullable: true }),
    specialties: t.stringList({ resolve: (obj) => Array.isArray(obj.specialties) ? obj.specialties : [] }),
    isActive: t.exposeBoolean('isActive'),
    hireDate: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.hireDate)?.toISOString(),
      nullable: true 
    }),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const LocationType = builder.objectRef<Location>('Location').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    description: t.exposeString('description', { nullable: true }),
    type: t.exposeString('type', { nullable: true }),
    capacity: t.exposeInt('capacity', { nullable: true }),
    equipment: t.stringList({ resolve: (obj) => Array.isArray(obj.equipment) ? obj.equipment : [] }),
    accessibility: t.stringList({ resolve: (obj) => Array.isArray(obj.accessibility) ? obj.accessibility : [] }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const EventSeriesType = builder.objectRef<EventSeries>('EventSeries').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    name: t.exposeString('name'),
    description: t.exposeString('description', { nullable: true }),
    isActive: t.exposeBoolean('isActive'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const RecurrencePatternType = builder.objectRef<RecurrencePattern>('RecurrencePattern').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    type: t.exposeString('type'),
    interval: t.exposeInt('interval'),
    daysOfWeek: t.intList({ resolve: (obj) => Array.isArray(obj.daysOfWeek) ? obj.daysOfWeek : [] }),
    dayOfMonth: t.exposeInt('dayOfMonth', { nullable: true }),
    weekOfMonth: t.exposeInt('weekOfMonth', { nullable: true }),
    monthOfYear: t.exposeInt('monthOfYear', { nullable: true }),
    endDate: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.endDate)?.toISOString(),
      nullable: true 
    }),
    occurrences: t.exposeInt('occurrences', { nullable: true }),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

const EventType = builder.objectRef<Event>('Event').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    title: t.exposeString('title'),
    description: t.exposeString('description', { nullable: true }),
    startTime: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.startTime)?.toISOString() || new Date().toISOString()
    }),
    endTime: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.endTime)?.toISOString() || new Date().toISOString()
    }),
    duration: t.exposeInt('duration', { nullable: true }),
    allDay: t.exposeBoolean('allDay'),
    maxParticipants: t.exposeInt('maxParticipants', { nullable: true }),
    currentParticipants: t.int({ 
      resolve: async (obj, _, ctx) => {
        // Count participants with 'registered' or 'attended' status
        const result = await ctx.db
          .select({ count: count() })
          .from(dbSchema.eventParticipants)
          .where(
            and(
              eq(dbSchema.eventParticipants.eventId, obj.id),
              inArray(dbSchema.eventParticipants.status, ['registered', 'attended'])
            )
          );
        
        return result[0]?.count || 0;
      }
    }),
    availableSpots: t.int({ 
      resolve: async (obj, _, ctx) => {
        if (!obj.maxParticipants) return null;
        
        // Count current participants
        const result = await ctx.db
          .select({ count: count() })
          .from(dbSchema.eventParticipants)
          .where(
            and(
              eq(dbSchema.eventParticipants.eventId, obj.id),
              inArray(dbSchema.eventParticipants.status, ['registered', 'attended'])
            )
          );
        
        const currentParticipants = result[0]?.count || 0;
        return obj.maxParticipants - currentParticipants;
      },
      nullable: true 
    }),
    registrationRequired: t.exposeBoolean('registrationRequired'),
    registrationDeadline: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.registrationDeadline)?.toISOString(),
      nullable: true 
    }),
    status: t.exposeString('status'),
    notes: t.exposeString('notes', { nullable: true }),
    isUserRegistered: t.boolean({
      resolve: async (obj, _, ctx) => {
        // if no user is logged in, they're not registered
        if (!ctx.user) return false;
        
        // check if current user has an active registration for the event (status = 'registered')
        const registration = await ctx.db.query.eventParticipants.findFirst({
          where: and(
            eq(dbSchema.eventParticipants.eventId, obj.id),
            eq(dbSchema.eventParticipants.userId, ctx.user.id),
            eq(dbSchema.eventParticipants.status, 'registered')
          )
        });
        
        return !!registration;
      }
    }),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

// User type
const UserType = builder.objectRef<User>('User').implement({
  fields: (t) => ({
    id: t.exposeID('id'),
    email: t.exposeString('email'),
    name: t.exposeString('name'),
    createdAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.createdAt)?.toISOString() || new Date().toISOString()
    }),
    updatedAt: t.field({ 
      type: 'DateTime', 
      resolve: (obj) => timestampToDate(obj.updatedAt)?.toISOString() || new Date().toISOString()
    }),
  }),
});

// HealthCheck type
interface HealthCheck {
  status: string;
  currentUser: User | null;
}

const HealthCheckType = builder.objectRef<HealthCheck>('HealthCheck').implement({
  fields: (t) => ({
    status: t.exposeString('status'),
    currentUser: t.field({
      type: UserType,
      nullable: true,
      resolve: (obj) => obj.currentUser,
    }),
  }),
});

// Query type with simplified event queries
builder.queryType({
  fields: (t) => ({
    // Basic health checks
    health: t.field({
      type: HealthCheckType,
      resolve: (_, __, ctx) => ({
        status: 'OK',
        currentUser: ctx.user || null,
      }),
    }),
    version: t.string({
      resolve: () => '1.0.0',
    }),
    timestamp: t.string({
      resolve: () => new Date().toISOString(),
    }),

    me: t.field({
      type: UserType,
      resolve: (_, __, ctx) => ctx.user || null,
      nullable: true
    }),
    
    // Simplified event queries - basic functionality only
    events: t.field({
      type: [EventType],
      args: {
        limit: t.arg.int({ required: false, defaultValue: 50 }),
        offset: t.arg.int({ required: false, defaultValue: 0 }),
      },
      resolve: async (_, args, ctx) => {
        const { limit = 50, offset = 0 } = args;
        const limitNumber = limit ?? 50;
        const offsetNumber = offset ?? 0;
        
        const events = await ctx.db
          .select()
          .from(dbSchema.events)
          .limit(limitNumber)
          .offset(offsetNumber);

        return events;
      },
    }),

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
        
        const nowInSeconds = Date.now() / 1000;

        // Get events that have already ended, sorted by endTime (most recent first)
        const events = await ctx.db
          .select()
          .from(dbSchema.events)
          .where(lte(dbSchema.events.endTime, nowInSeconds))
          .orderBy(desc(dbSchema.events.endTime))
          .limit(limitNumber)
          .offset(offsetNumber);

        return events;
      },
    }),

    event: t.field({
      type: EventType,
      args: {
        id: t.arg.id({ required: true }),
      },
      resolve: async (_, { id }, ctx) => {
        const eventId = parseInt(id);
        
        const result = await ctx.db
          .select()
          .from(dbSchema.events)
          .where(eq(dbSchema.events.id, eventId))
          .limit(1);

        if (!result.length) {
          return null;
        }

        return result[0];
      },
      nullable: true,
    }),

    // Supporting entity queries
    wellnessDimensions: t.field({
      type: [WellnessDimensionType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
      },
      resolve: async (_, { active }, ctx) => {
        if (active) {
          const results = await ctx.db
            .select()
            .from(dbSchema.wellnessDimensions)
            .where(eq(dbSchema.wellnessDimensions.isActive, true))
            .orderBy(dbSchema.wellnessDimensions.name);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.wellnessDimensions)
            .orderBy(dbSchema.wellnessDimensions.name);
          return results;
        }
      },
    }),

    hobbies: t.field({
      type: [HobbyType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
        category: t.arg.string({ required: false }),
      },
      resolve: async (_, { active, category }, ctx) => {
        const conditions = [];
        if (active) conditions.push(eq(dbSchema.hobbies.isActive, true));
        if (category) conditions.push(eq(dbSchema.hobbies.category, category));
        
        if (conditions.length > 0) {
          const results = await ctx.db
            .select()
            .from(dbSchema.hobbies)
            .where(and(...conditions))
            .orderBy(dbSchema.hobbies.name);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.hobbies)
            .orderBy(dbSchema.hobbies.name);
          return results;
        }
      },
    }),

    tags: t.field({
      type: [TagType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
      },
      resolve: async (_, { active }, ctx) => {
        if (active) {
          const results = await ctx.db
            .select()
            .from(dbSchema.tags)
            .where(eq(dbSchema.tags.isActive, true))
            .orderBy(dbSchema.tags.name);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.tags)
            .orderBy(dbSchema.tags.name);
          return results;
        }
      },
    }),

    levelsOfCare: t.field({
      type: [LevelOfCareType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
      },
      resolve: async (_, { active }, ctx) => {
        if (active) {
          const results = await ctx.db
            .select()
            .from(dbSchema.levelsOfCare)
            .where(eq(dbSchema.levelsOfCare.isActive, true))
            .orderBy(dbSchema.levelsOfCare.level);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.levelsOfCare)
            .orderBy(dbSchema.levelsOfCare.level);
          return results;
        }
      },
    }),

    facilitators: t.field({
      type: [FacilitatorType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
        department: t.arg.string({ required: false }),
      },
      resolve: async (_, { active, department }, ctx) => {
        const conditions = [];
        if (active) conditions.push(eq(dbSchema.facilitators.isActive, true));
        if (department) conditions.push(eq(dbSchema.facilitators.department, department));
        
        if (conditions.length > 0) {
          const results = await ctx.db
            .select()
            .from(dbSchema.facilitators)
            .where(and(...conditions))
            .orderBy(dbSchema.facilitators.lastName, dbSchema.facilitators.firstName);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.facilitators)
            .orderBy(dbSchema.facilitators.lastName, dbSchema.facilitators.firstName);
          return results;
        }
      },
    }),

    locations: t.field({
      type: [LocationType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
        type: t.arg.string({ required: false }),
      },
      resolve: async (_, { active, type }, ctx) => {
        const conditions = [];
        if (active) conditions.push(eq(dbSchema.locations.isActive, true));
        if (type) conditions.push(eq(dbSchema.locations.type, type));
        
        if (conditions.length > 0) {
          const results = await ctx.db
            .select()
            .from(dbSchema.locations)
            .where(and(...conditions))
            .orderBy(dbSchema.locations.name);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.locations)
            .orderBy(dbSchema.locations.name);
          return results;
        }
      },
    }),

    eventSeries: t.field({
      type: [EventSeriesType],
      args: {
        active: t.arg.boolean({ required: false, defaultValue: true }),
      },
      resolve: async (_, { active }, ctx) => {
        if (active) {
          const results = await ctx.db
            .select()
            .from(dbSchema.eventSeries)
            .where(eq(dbSchema.eventSeries.isActive, true))
            .orderBy(dbSchema.eventSeries.name);
          return results;
        } else {
          const results = await ctx.db
            .select()
            .from(dbSchema.eventSeries)
            .orderBy(dbSchema.eventSeries.name);
          return results;
        }
      },
    }),
  }),
});

// Mutation type with basic field
builder.mutationType({
  fields: (t) => ({
    ping: t.string({
      resolve: () => 'pong',
    }),
    registerForEvent: t.field({
      type: "String",
      args: {
        eventId: t.arg.id({ required:true }),
      },
      resolve: async (_, { eventId }, ctx) => {
        // check if user is logged in
        if (!ctx.user) {
          throw new Error('You must be logged in to register for this event');
        }

        const user = ctx.user;
        const eventIdAsNumber = Number(eventId)

        // fetch the event and check
        const event = await ctx.db.query.events.findFirst({
          where: eq(dbSchema.events.id, eventIdAsNumber)
        })

        if (!event) throw new Error('Event not found')
        if (!event.registrationRequired) throw new Error('This event does not require registration')
        if (event.status === 'cancelled') throw new Error('This event has been cancelled')
        if (event.status === 'completed') throw new Error('This event has already been completed')
        
        // validate event has not ended
        const now = new Date()
        if (timestampToDate(event.endTime)! < now) throw new Error('This event has already ended')

        // validate registration deadline has not passed
        if (event.registrationDeadline && timestampToDate(event.registrationDeadline)! < now) throw new Error('The registration deadline for this event has passed')
        
        await ctx.db.transaction(async (tx) => {
          // count the number of participants from eventParticipants table because event.currentParticipants is always set to 0 from seed data so it is stale
          if (event.maxParticipants) {
            const participantCount = await tx
              .select({ count: count() })
              .from(dbSchema.eventParticipants)
              .where(
                and(
                  eq(dbSchema.eventParticipants.eventId, eventIdAsNumber),
                  inArray(dbSchema.eventParticipants.status, ['registered'])
                )
              )
            const actualParticipants = participantCount[0]?.count || 0
            if (actualParticipants >= event.maxParticipants) throw new Error('This event is fully booked')
          }
          // here there is at least one spot available

          // check if user has any existing registration for this event
          const existingRegistration = await tx.query.eventParticipants.findFirst({
            where: and(
              eq(dbSchema.eventParticipants.eventId, eventIdAsNumber),
              eq(dbSchema.eventParticipants.userId, user.id)
            )
          })

          if (existingRegistration) {
            if (existingRegistration.status === 'registered') throw new Error('You are already registered for this event')
            if (existingRegistration.status === 'attended') throw new Error('You have already attended this event')
            if (existingRegistration.status === 'no_show') throw new Error('You were marked as no-show for this event and cannot register again')

            // user previously cancelled (a.k.a status is "cancelled"), so update their registration back to 'registered'
            await tx
              .update(dbSchema.eventParticipants)
              .set({ status: 'registered' })
              .where(eq(dbSchema.eventParticipants.id, existingRegistration.id))

            return 'You have successfully re-registered for the event';
          }

          // user has never registered, so create a new registration
          await tx.insert(dbSchema.eventParticipants).values({
            eventId: eventIdAsNumber,
            userId: user.id,
            status: 'registered'
          })
        }) 
        
        return 'You have successfully registered for the event';
      }
    }),
    cancelEventRegistration: t.field({
      type: "String",
      args: {
        eventId: t.arg.id({ required: true })
      },
      resolve: async (_, { eventId }, ctx) => {
        // check if user is logged in
        if (!ctx.user) {
          throw new Error('You must be logged in to register for this event');
        }

        const eventIdAsNumber = Number(eventId)

        // fetch the event and check
        const event = await ctx.db.query.events.findFirst({
          where: eq(dbSchema.events.id, eventIdAsNumber)
        })

        if (!event) throw new Error('Event not found')
        if (!event.registrationRequired) throw new Error('You cannot cancel registration for an event that does not require registration')
        if (event.status === 'cancelled') throw new Error('This event has been cancelled')
        if (event.status === 'completed') throw new Error('This event has already been completed')

        // validate event has not ended
        const now = new Date()
        if (event.endTime && timestampToDate(event.endTime)! < now) throw new Error('This event has already ended')

        // validate registration deadline has not passed
        if (event.registrationDeadline && timestampToDate(event.registrationDeadline)! < now) throw new Error('You cannot cancel registration after the registration deadline has passed')
        
        // check if user has any registration record for this event
        const existingRegistration = await ctx.db.query.eventParticipants.findFirst({
          where: and(
            eq(dbSchema.eventParticipants.eventId, eventIdAsNumber),
            eq(dbSchema.eventParticipants.userId, ctx.user.id)
          )
        })

        if (!existingRegistration) throw new Error('You are not registered for this event')
        
        // check the current status and provide appropriate error messages
        if (existingRegistration.status === 'attended') throw new Error('You cannot cancel registration after attending the event')
        if (existingRegistration.status === 'no_show') throw new Error('You cannot cancel registration after missing the event')
        if (existingRegistration.status === 'cancelled') throw new Error('You have already cancelled your registration for this event')
        
        // here, the status should be 'registered
        // so update the registration status to 'cancelled'
        await ctx.db
          .update(dbSchema.eventParticipants)
          .set({ status: 'cancelled' })
          .where(eq(dbSchema.eventParticipants.id, existingRegistration.id))

        return 'Your registration has been successfully cancelled for the event';
      }
    })
  }),
});

// Build and export schema
export function createSchema() {
  return builder.toSchema();
}

// Export SDL string representation
export function createSchemaSDL() {
  const schema = builder.toSchema();
  return printSchema(schema);
} 