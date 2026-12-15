import { type ClientSchema, a, defineData } from '@aws-amplify/backend';
import { aiPlanner } from '../functions/ai-planner/resource';

const schema = a.schema({
  VendorBooking: a
    .model({
      bookingRef: a.string().required(),
      vendorId: a.string().required(),
      vendorName: a.string().required(),
      vendorCategory: a.string().required(),
      vendorPhoto: a.string(),
      vendorCity: a.string(),
      eventId: a.string(),
      eventTitle: a.string().required(),
      organizerId: a.string().required(),
      organizerName: a.string().required(),
      organizerEmail: a.string().required(),
      packageId: a.string().required(),
      packageName: a.string().required(),
      packageTier: a.string().required(),
      totalAmount: a.integer().required(),
      advanceAmount: a.integer().required(),
      paidAmount: a.integer().required(),
      paymentType: a.string().required(),
      paymentStatus: a.string().required(),
      bookingStatus: a.string().required(),
      bookingDate: a.string().required(),
      venueAddress: a.string(),
      notes: a.string(),
      commissionAmount: a.integer().required(),
      createdAt: a.string().required(),
    })
    .authorization((allow) => [allow.publicApiKey()]),

  VendorChatMessage: a
    .model({
      bookingId: a.string().required(),
      sender: a.string().required(),
      senderName: a.string().required(),
      text: a.string().required(),
      timestamp: a.string().required(),
    })
    .authorization((allow) => [allow.publicApiKey()]),

  generateEventPlan: a
    .query()
    .arguments({
      mode: a.string().required(),
      eventType: a.string(),
      guestCount: a.string(),
      vibe: a.string(),
      budget: a.string(),
      durationHours: a.string(),
      hostRole: a.string(),
      promptText: a.string(),
    })
    .returns(a.string())
    .authorization((allow) => [allow.publicApiKey()])
    .handler(a.handler.function(aiPlanner)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
