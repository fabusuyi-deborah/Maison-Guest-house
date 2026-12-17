  import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

  export interface BookingLineItem {
    id: number;
    label: string;
    priceCents: number;
    bookingId: number;
  };

  export interface Booking {
    id: number;
    confirmationCode: string;
    guestName: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    paymentMethod: string;
    currency: string;
    totalCents: number;
    createdAt: string;
    lineItems: BookingLineItem[];
  }

  export interface ChatMessage {
    id: number;
    sender: "guest" | "host";
    body: string;
    createdAt: string;
    bookingId: number;
  }

  export const bookingApi = createApi({
    reducerPath: "bookingApi",
    tagTypes: ["Messages"],
    baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
    endpoints: (builder) => ({
      getBooking: builder.query<Booking, string>({
        query: (code) => `/bookings/${code}`
      }),

      getMessages: builder.query<ChatMessage[], string>({
        query: (code) => `/bookings/${code}/messages`,
        providesTags: ["Messages"],
      }),
      
      sendMessage: builder.mutation<ChatMessage, { code: string; body: string }>({
        query: ({ code, body }) => ({
          url: `/bookings/${code}/messages`,
          method: "POST",
          body: { body },
        }),
        invalidatesTags: ["Messages"],
  }),
    }),
  })

  export const { useGetBookingQuery, useGetMessagesQuery, useSendMessageMutation } = bookingApi;