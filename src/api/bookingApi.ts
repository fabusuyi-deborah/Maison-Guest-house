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

export const bookingApi = createApi({
  reducerPath: "bookingApi",
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
  endpoints: (builder) => ({
    getBooking: builder.query<Booking, string>({
      query: (code) => `/bookings/${code}`
    }),
  }),
})

export const { useGetBookingQuery } = bookingApi;