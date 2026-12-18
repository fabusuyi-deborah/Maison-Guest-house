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
    
  export type PlaceCategory = "eat" | "swim" | "walk";

export interface Place {
  id: number;
  pinNumber: number;
  name: string;
  category: PlaceCategory;
  description: string;
  walkMinutes: number;
  x: number;
  y: number;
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
          // Optimistic update: show the guest's message right away instead of
          // waiting for the POST + refetch. The refetch triggered by
          // invalidatesTags then replaces it with the real saved message.
          async onQueryStarted({ code, body }, { dispatch, queryFulfilled }) {
            const patch = dispatch(
              bookingApi.util.updateQueryData("getMessages", code, (draft) => {
                draft.push({
                  id: -Date.now(), // temporary id, never clashes with real ones
                  sender: "guest",
                  body,
                  createdAt: new Date().toISOString(),
                  bookingId: 0, // placeholder until the server's copy arrives 
                });
              })
            );
            try {
              await queryFulfilled;
            } catch {
              patch.undo(); // sending failed: remove the temporary message
            }
          },
          invalidatesTags: ["Messages"],
        }),
        
         getPlaces: builder.query<Place[], void>({
            query: () => "/places",
          })
      }),
    })

    export const { useGetBookingQuery, useGetMessagesQuery, useSendMessageMutation, useGetPlacesQuery } = bookingApi;