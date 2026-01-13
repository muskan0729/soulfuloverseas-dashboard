import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../css/sidebar.css";
import Logo from "../images/apralogo.png";

export const Sidebar = ({ open, setOpen }) => {
  const role = atob(localStorage.getItem("role"));
  const [activeDropdown, setActiveDropdown] = useState(null);

  const location = useLocation();
  const currentPath = location.pathname;

  const toggleDropdown = (name) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  const menu = [
    { label: "Dashboard", icon: "fa-chart-pie", link: "/dashboard" },

    ...(role === "admin"
      ? [
          {
            label: "Scheme Manager",
            icon: "fa-money-check",
            dropdown: "scheme",
            items: [{ label: "Scheme", link: "/scheme" }],
          },
          {
            label: "Member",
            icon: "fa-user-group",
            dropdown: "member",
            items: [{ label: "Merchant Onboarding", link: "/member-list" }],
          },
          {
            label: "Fund",
            icon: "fa-piggy-bank",
            dropdown: "fund",
            items: [
              { label: "Load Wallet", link: "/load-wallet" },
              { label: "Payin Settlement", link: "/payin-settlement" },
            ],
          },
          {
            label: "Onboard Bank",
            icon: "fa-building-columns",
            dropdown: "bank",
            items: [{ label: "Bank", link: "/onboard-bank" }],
          },
          {
            label: "Transaction History",
            icon: "fa-clock-rotate-left",
            dropdown: "txn",
            items: [
              { label: "UPI Statement", link: "/upi-statement" },
              { label: "Payout Statement", link: "/payout-statement" },
            ],
          },
          {
            label: "Account Statement",
            icon: "fa-layer-group",
            dropdown: "account",
            items: [
              { label: "Topup Statement", link: "/topup-statement" },
              {
                label: "Settlement Payin Statement",
                link: "/settlement-payin-statement",
              },
            ],
          },
        ]
      : []),

    ...(role === "user"
      ? [
          {
            label: "Payout",
            icon: "fa-credit-card",
            dropdown: "payout",
            items: [{ label: "Request", link: "/payout-request" }],
          },
          {
            label: "Payin",
            icon: "fa-money-bill-transfer",
            dropdown: "payin",
            items: [{ label: "Request", link: "/payin-request" }],
          },
          {
            label: "Transaction History",
            icon: "fa-clock-rotate-left",
            dropdown: "txn",
            items: [
              { label: "UPI Statement", link: "/upi-statement" },
              { label: "Payout Statement", link: "/payout-statement" },
            ],
          },
          {
            label: "Account Statement",
            icon: "fa-layer-group",
            dropdown: "account",
            items: [
              { label: "Topup Statement", link: "/topup-statement" },
              {
                label: "Settlement Payin Statement",
                link: "/settlement-payin-statement",
              },
            ],
          },
          {
            label: "Api Settings",
            icon: "fa-gears",
            dropdown: "api",
            items: [{ label: "Callback & Token", link: "/api-settings" }],
          },
          {
            label: "API Documents",
            icon: "fa-file-lines",
            dropdown: "apidoc",
            items: [
              { label: "Payin Documents", link: "/payin-doc" },
              { label: "Payout Documents", link: "/payout-doc" },
            ],
          },
        ]
      : []),

    ...(role === "crypto"
      ? [
          {
            label: "Transaction History",
            icon: "fa-clock-rotate-left",
            dropdown: "txn",
            items: [{ label: "Crypto Statement", link: "/crypto-statement" }],
          },
        ]
      : []),

    {
      label: "Complaints",
      icon: "fa-comment",
      dropdown: "tickets",
      items: [{ label: "View Complain", link: "/view-complain" }],
    },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/30 z-30 md:hidden transition-opacity duration-300 ${
          open ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-60 p-3 flex flex-col
        bg-gradient-to-b from-[#ffe3bd] to-[#ffedd7]
        backdrop-blur-sm shadow-xl border-r border-[#f0cda4]/40
        z-40 transform transition-transform duration-300 ease-in-out
        md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Close button mobile */}
        <button
          className="absolute top-4 right-4 text-xl md:hidden"
          onClick={() => setOpen(false)}
        >
          <i className="fa-solid fa-xmark text-[#cc7a2b]"></i>
        </button>

        {/* Logo */}
        <div className="flex justify-center py-4">
          <Link to="/dashboard">
            <div className="rounded-full h-20 w-20 bg-white shadow-md flex items-center justify-center border border-[#ffbf84]">
              <img src={Logo} className="w-14" alt="Logo" />
            </div>
          </Link>
        </div>

        {/* MENU LIST */}
        <ul className="space-y-8 font-medium sidebar flex-1 overflow-y-auto custom-scrollbar">
          {menu.map((item, i) => {
            const isParentActive =
              item.items?.some((sub) => sub.link === currentPath) ?? false;

            return (
              <li key={i}>
                {!item.dropdown ? (
                  <Link
                    to={item.link}
                    className={`flex items-center w-full p-2 rounded-lg transition-all duration-300 text-base
              ${
                currentPath === item.link
                  ? "bg-[#ffb376] text-black shadow-md"
                  : "text-[#935a2f] hover:bg-[#ffcf9d] hover:text-black"
              }`}
                  >
                    <i className={`fa-solid ${item.icon} text-base mr-3`}></i>
                    {item.label}
                  </Link>
                ) : (
                  <>
                    {/* Parent */}
                    <button
                      className={`flex items-center w-full p-2 rounded-lg transition-all duration-300 text-base
                ${
                  isParentActive
                    ? "bg-[#ffb376] text-black shadow-md"
                    : "text-[#935a2f] hover:bg-[#ffcf9d] hover:text-black"
                }`}
                      onClick={() => toggleDropdown(item.dropdown)}
                    >
                      <i className={`fa-solid ${item.icon} text-base mr-3`}></i>
                      {item.label}
                      <i
                        className={`fa-solid fa-chevron-down text-xs ml-auto transition-transform duration-300 ${
                          activeDropdown === item.dropdown ? "rotate-180" : ""
                        }`}
                      ></i>
                    </button>

                    {/* Submenu */}
                    <div
                      className={`ml-4 flex flex-col space-y-5 transition-all duration-300 overflow-hidden ${
                        activeDropdown === item.dropdown
                          ? "max-h-40 opacity-100 mt-1"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      {item.items.map((sub, j) => {
                        const isActive = currentPath === sub.link;

                        return (
                          <Link key={j} to={sub.link}>
                            <div
                              className={`flex items-center p-2 rounded-lg text-base transition-all duration-300
                        ${
                          isActive
                            ? "bg-[#ffb376] text-black shadow"
                            : "text-[#935a2f] hover:bg-[#ffe3bd] hover:text-black"
                        }`}
                            >
                              <i
                                className={`fa-solid fa-circle text-[6px] mr-2 ${
                                  isActive ? "text-black" : "text-[#935a2f]"
                                }`}
                              ></i>
                              {sub.label}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};
