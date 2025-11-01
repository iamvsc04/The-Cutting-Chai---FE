import React from "react";
import { Nav } from "react-bootstrap";
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="bg-dark text-white vh-100 p-3" style={{ width: "250px" }}>
      <h4 className="text-center mb-4">☕ Cutting Chai</h4>
      <Nav className="flex-column">
        <Nav.Link as={Link} to="/admin/dashboard" className="text-white">
          Dashboard
        </Nav.Link>
        <Nav.Link as={Link} to="/admin/branches" className="text-white">
          Branches
        </Nav.Link>
        <Nav.Link as={Link} to="/admin/menu" className="text-white">
          Menu
        </Nav.Link>
        <Nav.Link as={Link} to="/admin/orders" className="text-white">
          Orders
        </Nav.Link>
        <Nav.Link as={Link} to="/admin/reports" className="text-white">
          Reports
        </Nav.Link>
        <Nav.Link as={Link} to="/admin/staff" className="text-white">
          Staff
        </Nav.Link>
      </Nav>
    </div>
  );
};

export default Sidebar;
