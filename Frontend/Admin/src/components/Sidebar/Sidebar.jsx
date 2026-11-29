import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  MessageSquare,
  LogOut,
  Sofa,
  X,
} from "lucide-react";
import "./Sidebar.css";

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Manage Products",
    path: "/manage-products",
    icon: Package,
  },
  {
    title: "Add Product",
    path: "/add-product",
    icon: PlusCircle,
  },
  {
    title: "Manage Orders",
    path: "/manage-orders",
    icon: ShoppingBag,
  },
  {
    title: "Manage Enquiries",
    path: "/manage-enquiries",
    icon: MessageSquare,
  },
];

const Sidebar = ({ isOpen, closeSidebar }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("woody-admin-login");
    navigate("/login");
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? "show" : ""}`}
        onClick={closeSidebar}
      />

      <aside className={`admin-sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <div className="sidebar-brand">
            <Sofa size={29} />
            <span>WOODY</span>
          </div>

          <button
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="sidebar-menu-heading">
          MENU
        </div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={20} strokeWidth={1.8} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-bottom-brand">
            <Sofa size={20} />
            <div>
              <h4>WOODY</h4>
              <p>Furniture Administration</p>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <p className="sidebar-copyright">
            © {new Date().getFullYear()} WOODY
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
