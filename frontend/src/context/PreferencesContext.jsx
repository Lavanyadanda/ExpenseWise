
import {
    createContext,
    useContext,
    useState,
    useEffect,
  } from "react";

  const PreferencesContext = createContext(null);

  const defaultPreferences = {
    currency: "INR",
    theme: "light",
    dateFormat: "DD-MM-YYYY",
    notifications: true,
  };

  const locales = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "en-DE",
    GBP: "en-GB",
  };

  export function PreferencesProvider({ children }) {
    const [preferences, setPreferences] = useState(() => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("expenseWiseSettings")
        );

        return { ...defaultPreferences, ...saved };
      } catch {
        return { ...defaultPreferences };
      }
    });

    useEffect(() => {
      document.body.classList.toggle(
        "dark-mode",
        preferences.theme === "dark"
      );
    }, [preferences.theme]);

    function updatePreference(name, value) {
      setPreferences((previous) => {
        const updated = { ...previous, [name]: value };

        localStorage.setItem(
          "expenseWiseSettings",
          JSON.stringify(updated)
        );

        return updated;
      });
    }

    function savePreferences() {
      localStorage.setItem(
        "expenseWiseSettings",
        JSON.stringify(preferences)
      );
    }

    function resetPreferences() {
      const defaults = { ...defaultPreferences };

      setPreferences(defaults);

      localStorage.setItem(
        "expenseWiseSettings",
        JSON.stringify(defaults)
      );
    }

    function formatCurrency(amount) {
      return new Intl.NumberFormat(
        locales[preferences.currency] || "en-IN",
        {
          style: "currency",
          currency: preferences.currency,
          maximumFractionDigits: 2,
        }
      ).format(Number(amount) || 0);
    }

    function formatDate(dateValue) {
      if (!dateValue) return "";

      const date = new Date(`${dateValue}T00:00:00`);

      if (Number.isNaN(date.getTime())) return dateValue;

      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();

      switch (preferences.dateFormat) {
        case "MM-DD-YYYY":
          return `${month}-${day}-${year}`;

        case "YYYY-MM-DD":
          return `${year}-${month}-${day}`;

        default:
          return `${day}-${month}-${year}`;
      }
    }

    return (
      <PreferencesContext.Provider
        value={{
          preferences,
          updatePreference,
          savePreferences,
          resetPreferences,
          formatCurrency,
          formatDate,
        }}
      >
        {children}
      </PreferencesContext.Provider>
    );
  }

  export function usePreferences() {
    const context = useContext(PreferencesContext);

    if (!context) {
      throw new Error(
        "usePreferences must be used inside PreferencesProvider"
      );
    }

    return context;
  }
