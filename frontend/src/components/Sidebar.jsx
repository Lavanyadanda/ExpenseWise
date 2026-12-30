import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  CircleHelp,
  WalletCards,
  X,
} from "lucide-react";

import NotificationBell from "./NotificationBell";

function Sidebar({
  activeSection,
  onNavigate,
  profile,
  isOpen,
}) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
    { id: "budgets", label: "Budgets", icon: Wallet },
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon">
          <WalletCards size={24} />
        </div>

        <h2>ExpenseWise</h2>

        <NotificationBell />

        <button
          type="button"
          className="sidebar-close-button"
          aria-label="Close navigation menu"
          onClick={() => onNavigate(activeSection)}
        >
          <X size={22} />
        </button>
      </div>

      <div className="nav-section">
        <p className="nav-heading">MENU</p>

        <nav className="nav-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          type="button"
          className={`nav-item ${
            activeSection === "help" ? "active" : ""
          }`}
          onClick={() => onNavigate("help")}
        >
          <CircleHelp size={20} />
          <span>Help & Support</span>
        </button>

        <button
          type="button"
          className={`nav-item ${
            activeSection === "settings" ? "active" : ""
          }`}
          onClick={() => onNavigate("settings")}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>

      <button
        type="button"
        className={`profile-section ${
          activeSection === "account" ? "active" : ""
        }`}
        onClick={() => onNavigate("account")}
      >
        <div className="profile-avatar">
          {profile?.name?.trim().charAt(0).toUpperCase() || "L"}
        </div>

        <div className="profile-info">
          <strong>{profile?.name || "Lavanya"}</strong>
          <span>
            {profile?.occupation ||
              profile?.accountType ||
              "Personal Account"}
          </span>
        </div>
      </button>
    </aside>
  );
}

export default Sidebar;
