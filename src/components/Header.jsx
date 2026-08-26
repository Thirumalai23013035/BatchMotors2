import {
  ShieldCheck,
  Factory,
  Activity
} from "lucide-react";

function Header() {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h1>Bright Motors</h1>
          <span>Quality Management</span>
        </div>
      </div>

      <div className="header-right">
        <div className="system-status">
          <span className="status-dot"></span>
          <span>System Online</span>
        </div>

        <div className="plant-info">
          <Factory size={17} />
          <span>Production Plant</span>
        </div>
      </div>
    </header>
  );
}

export default Header;