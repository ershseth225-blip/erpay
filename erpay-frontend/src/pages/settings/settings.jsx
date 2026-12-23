
import { useState } from "react";
import {
  Building2,
  User,
  Bell,
  Palette,
  ShieldCheck,
  Save,
  Lock,
} from "lucide-react";
import "./settings.css";

function Settings() {
  const [activeTab, setActiveTab] = useState("company");
  const [saved, setSaved] = useState(false);

  const [company, setCompany] = useState({
    name: "ERPAY Technologies",
    email: "admin@erpay.com",
    phone: "+91 9876543210",
    address: "Jammu, Jammu and Kashmir, India",
  });

  const [admin, setAdmin] = useState({
    name: "Administrator",
    email: "admin@erpay.com",
    role: "Super Admin",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    leave: true,
    payroll: true,
    attendance: false,
  });

  const [appearance, setAppearance] = useState("Light");

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building2 },
    { id: "account", label: "Admin Account", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  const updateCompany = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const updateAdmin = (e) => {
    setAdmin({ ...admin, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const toggleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
    setSaved(false);
  };

  const saveSettings = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const changePassword = (e) => {
    e.preventDefault();

    if (!passwords.current || !passwords.newPassword || !passwords.confirm) {
      alert("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      alert("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      alert("New password and confirmation do not match.");
      return;
    }

    alert("Password form validated. Backend integration is required to actually change your password.");
    setPasswords({ current: "", newPassword: "", confirm: "" });
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your company and application preferences.</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-sidebar">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="settings-content">
          {activeTab === "company" && (
            <div className="settings-section">
              <div className="settings-section-heading">
                <Building2 size={21} />
                <div>
                  <h2>Company Profile</h2>
                  <p>Update your organization information.</p>
                </div>
              </div>

              <div className="settings-form">
                <label>
                  Company Name
                  <input name="name" value={company.name} onChange={updateCompany} />
                </label>

                <label>
                  Company Email
                  <input name="email" type="email" value={company.email} onChange={updateCompany} />
                </label>

                <label>
                  Phone Number
                  <input name="phone" value={company.phone} onChange={updateCompany} />
                </label>

                <label>
                  Company Address
                  <textarea name="address" value={company.address} onChange={updateCompany} />
                </label>
              </div>
            </div>
          )}

          {activeTab === "account" && (
            <div className="settings-section">
              <div className="settings-section-heading">
                <User size={21} />
                <div>
                  <h2>Admin Account</h2>
                  <p>Manage administrator account information.</p>
                </div>
              </div>

              <div className="settings-form">
                <label>
                  Admin Name
                  <input name="name" value={admin.name} onChange={updateAdmin} />
                </label>

                <label>
                  Admin Email
                  <input name="email" type="email" value={admin.email} onChange={updateAdmin} />
                </label>

                <label>
                  Account Role
                  <input value={admin.role} disabled />
                </label>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="settings-section">
              <div className="settings-section-heading">
                <Palette size={21} />
                <div>
                  <h2>Appearance</h2>
                  <p>Choose your preferred application theme.</p>
                </div>
              </div>

              <div className="appearance-options">
                {["Light", "Dark"].map((theme) => (
                  <button
                    key={theme}
                    className={`appearance-option ${appearance === theme ? "selected" : ""}`}
                    onClick={() => {
                      setAppearance(theme);
                      setSaved(false);
                    }}
                  >
                    <div className={`theme-preview ${theme.toLowerCase()}-preview`}>
                      <div />
                      <div />
                      <div />
                    </div>
                    <span>{theme} Mode</span>
                    <small>{appearance === theme ? "Selected" : "Select theme"}</small>
                  </button>
                ))}
              </div>

              <p className="settings-note">
                Theme selection is currently a frontend preference preview.
                Full application-wide theme switching will be added later.
              </p>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="settings-section">
              <div className="settings-section-heading">
                <Bell size={21} />
                <div>
                  <h2>Notifications</h2>
                  <p>Choose which notifications you want to receive.</p>
                </div>
              </div>

              <div className="notification-list">
                {[
                  { key: "email", title: "Email Notifications", desc: "Receive general updates by email." },
                  { key: "leave", title: "Leave Requests", desc: "Get updates about employee leave requests." },
                  { key: "payroll", title: "Payroll Updates", desc: "Receive monthly payroll notifications." },
                  { key: "attendance", title: "Attendance Alerts", desc: "Get employee attendance updates." },
                ].map((item) => (
                  <div className="notification-item" key={item.key}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.desc}</p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[item.key]}
                      className={`toggle-switch ${notifications[item.key] ? "on" : ""}`}
                      onClick={() => toggleNotification(item.key)}
                    >
                      <span />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="settings-section">
              <div className="settings-section-heading">
                <ShieldCheck size={21} />
                <div>
                  <h2>Security</h2>
                  <p>Manage your account password.</p>
                </div>
              </div>

              <form className="settings-form" onSubmit={changePassword}>
                <label>
                  <span><Lock size={14} /> Current Password</span>
                  <input
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    placeholder="Enter current password"
                  />
                </label>

                <label>
                  <span><Lock size={14} /> New Password</span>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    placeholder="Minimum 8 characters"
                  />
                </label>

                <label>
                  <span><Lock size={14} /> Confirm New Password</span>
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    placeholder="Confirm new password"
                  />
                </label>

                <button className="settings-save-btn" type="submit">
                  Validate Password Form
                </button>

                <p className="settings-note">
                  Actual password changes require backend authentication.
                </p>
              </form>
            </div>
          )}

          {activeTab !== "security" && (
            <div className="settings-footer">
              <span className={saved ? "save-success" : "save-message"}>
                {saved ? "Settings saved in this session!" : ""}
              </span>

              <button className="settings-save-btn" onClick={saveSettings}>
                <Save size={17} />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;
