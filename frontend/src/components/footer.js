import React from "react";
import "./navbar-footer.css";

const Footer = () => {
  return (
    <footer className="footer-container">
      <p className="footer-text">
        © {new Date().getFullYear()} Event-Booking-Platform. All Rights Reserved
      </p>
      <div className="footer-links">
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
        <a href="/privacy">Privacy Policy</a>
      </div>
    </footer>
  );
};

export default Footer;
