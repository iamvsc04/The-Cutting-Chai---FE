import React from "react";
import { Navbar as BSNavbar } from "react-bootstrap";

const Navbar = ({ title }) => {
  return (
    <BSNavbar bg="light" className="shadow-sm p-3">
      <h5 className="mb-0">{title}</h5>
    </BSNavbar>
  );
};

export default Navbar;
