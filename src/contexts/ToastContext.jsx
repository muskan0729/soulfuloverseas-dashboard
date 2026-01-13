import React, { createContext, useContext, useState, useCallback } from "react";
import clsx from "clsx"; // optional for conditional classnames

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000); // auto hide after 4s
  }, []);

  const value = {
    showToast,
    success: (msg) => showToast(msg, "success"),
    error: (msg) => showToast(msg, "error"),
    info: (msg) => showToast(msg, "info"),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Toast container */}
      {toast && (
        <div className="fixed top-0 left-0 w-full flex justify-center z-[9999] pointer-events-none">
          <div
            className={clsx(
              "mt-4 max-w-xl w-[90%] flex items-center gap-3 px-6 py-3 rounded-lg shadow-lg text-sm font-medium animate-slide-down pointer-events-auto",
              toast.type === "success"
                ? "bg-green-50 text-green-800 border border-green-200"
                : toast.type === "error"
                ? "bg-red-50 text-red-800 border border-red-200"
                : "bg-yellow-50 text-yellow-800 border border-yellow-200"
            )}
          >
            <span className="text-lg">
              {toast.type === "success" && "✔"}
              {toast.type === "error" && "⚠"}
              {toast.type === "info" && "ℹ"}
            </span>
            <p className="flex-1">{toast.message}</p>
          </div>
        </div>
      )}

    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
