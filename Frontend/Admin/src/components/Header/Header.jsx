import React from "react";
import { Menu, Bell, UserRound } from "lucide-react";
import "./Header.css";

const Header = ({ toggleSidebar }) => {
  return (
    <header className="admin-header">

      <div className="header-left">
        <button
          className="header-menu-btn"
          onClick={toggleSidebar}
          aria-label="Open sidebar"
        >
          <Menu size={24} />
        </button>

        <div className="header-title">
          <h2>WOODY Admin</h2>
          <p>Manage your furniture store</p>
        </div>
      </div>

      <div className="header-right">
        {/* <button className="header-notification" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button> */}

        <div className="header-profile">
          <div className="header-avatar">
            <UserRound size={21} />
          </div>

          <div className="header-profile-info">
            <h4>Administrator</h4>
            <span>Store Admin</span>
          </div>
        </div>
      </div>

    </header>
  );
};

export default Header;
