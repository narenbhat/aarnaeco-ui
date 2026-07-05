import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { apiSlice } from "../../services/api/apiSlice";
import authReducer from "./authSlice";
import uiReducer from "./uiSlice";

import { injectStore } from "../../services/api/axios";
import "../../services/api/donorApi";
import "../../services/api/staffApi";
import "../../services/api/notificationApi";
import "../../services/api/payoutApi";
import "../../services/api/pricingApi";

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

setupListeners(store.dispatch);
injectStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
