import { useState } from "react";

import {
  Palette,
  IndianRupee,
  CalendarDays,
  Bell,
  Save,
  RotateCcw,
} from "lucide-react";

import { usePreferences } from "../context/PreferencesContext";
import "../App.css";

function SettingsPage() {
  const {
    preferences,
    updatePreference,
    savePreferences,
    resetPreferences,
  } = usePreferences();

  const [message, setMessage] = useState("");

  function handleSave() {
    savePreferences();
    setMessage("Settings saved successfully!");
  }

  function handleReset() {
    resetPreferences();
    setMessage("Settings restored to default.");
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    updatePreference(
      name,
      type === "checkbox" ? checked : value
    );

    setMessage("");
  }

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Customize your ExpenseWise experience.</p>
      </div>

      {/* Appearance */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <Palette size={22} />
          <div>
            <h3>Appearance</h3>
            <p>Choose how ExpenseWise looks.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="theme">Display Theme</label>

          <select
            id="theme"
            name="theme"
            value={preferences.theme}
            onChange={handleChange}
          >
            <option value="light">Light Mode</option>
            <option value="dark">Dark Mode</option>
          </select>
        </div>
      </div>

      {/* Currency */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <IndianRupee size={22} />
          <div>
            <h3>Currency Preferences</h3>
            <p>Select your preferred currency.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="currency">Currency</label>

          <select
            id="currency"
            name="currency"
            value={preferences.currency}
            onChange={handleChange}
          >
            <option value="INR">Indian Rupee (₹)</option>
            <option value="USD">US Dollar ($)</option>
            <option value="EUR">Euro (€)</option>
            <option value="GBP">British Pound (£)</option>
          </select>
        </div>
      </div>

      {/* Date Format */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <CalendarDays size={22} />
          <div>
            <h3>Date Preferences</h3>
            <p>Choose your preferred date format.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="dateFormat">Date Format</label>

          <select
            id="dateFormat"
            name="dateFormat"
            value={preferences.dateFormat}
            onChange={handleChange}
          >
            <option value="DD-MM-YYYY">DD-MM-YYYY</option>
            <option value="MM-DD-YYYY">MM-DD-YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
      </div>

      {/* Notifications */}
      <div className="settings-card">
        <div className="settings-card-heading">
          <Bell size={22} />
          <div>
            <h3>Notifications</h3>
            <p>Manage your notification preference.</p>
          </div>
        </div>

        <label className="settings-toggle">
          <span>
            <strong>Enable Notifications</strong>
            <small>
              Receive useful financial alerts inside ExpenseWise.
            </small>
          </span>

          <input
            type="checkbox"
            name="notifications"
            checked={preferences.notifications}
            onChange={handleChange}
          />

          <span className="settings-toggle-slider"></span>
        </label>
      </div>

      {/* Buttons */}
      <div className="settings-actions">
        <button
          type="button"
          className="save-settings-btn"
          onClick={handleSave}
        >
          <Save size={17} />
          Save Settings
        </button>

        <button
          type="button"
          className="reset-settings-btn"
          onClick={handleReset}
        >
          <RotateCcw size={17} />
          Reset to Default
        </button>
      </div>

      {message && (
        <p className="settings-message" role="status">
          {message}
        </p>
      )}

    </div>
  );
}

export default SettingsPage;
