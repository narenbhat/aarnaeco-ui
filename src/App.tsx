import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { AppRouter } from "./app/router";
import { Toaster } from "sonner";
import { setTheme } from "./app/store/uiSlice";

const AppContent: React.FC = () => {
  const dispatch = store.dispatch;

  // Initialize theme on app startup
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "system";
    dispatch(setTheme(savedTheme as any));
  }, [dispatch]);

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" richColors closeButton />
    </>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
