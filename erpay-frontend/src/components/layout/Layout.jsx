
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  Settings,
  LogOut,
  Bell
} from "lucide-react";

import "./Layout.css";

function Layout() {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Employees", path: "/employees", icon: Users },
    { name: "Attendance", path: "/attendance", icon: CalendarCheck },
    { name: "Leaves", path: "/leaves", icon: CalendarDays },
    { name: "Payroll", path: "/payroll", icon: Wallet },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <div className="erp-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">E</div>
          <h2>ERPAY</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <LogOut size={19} />
          <span>Logout</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <h3>HR Management System</h3>
            <p>Welcome to ERPAY</p>
          </div>

          <div className="topbar-right">
            <Bell size={21} />
            <div className="profile-avatar">A</div>
            <span>Admin</span>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>

    </div>
  );
}

export default Layout;
