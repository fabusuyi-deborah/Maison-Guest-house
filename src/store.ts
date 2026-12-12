import { configureStore } from "@reduxjs/toolkit";
import { bookingApi } from "./api/bookingApi";

export const store = configureStore({
  reducer: {
    [bookingApi.reducerPath]: bookingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(bookingApi.middleware),
});