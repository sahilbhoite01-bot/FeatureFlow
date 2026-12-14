import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children, timeout = 3000 }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const showToast = useCallback((message, type = "success") => {
    if (!message) return;
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), timeout);
  }, [timeout]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return <ToastContext.Provider value={{ showToast }}>
    {children}
    <AnimatePresence>
      {toast && <motion.div className="ff-toast" data-kind={toast.type} role={toast.type === "error" ? "alert" : "status"}
        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
        {toast.type === "error" ? <FiAlertCircle aria-hidden="true" /> : <FiCheckCircle aria-hidden="true" />}
        <span>{toast.message}</span>
      </motion.div>}
    </AnimatePresence>
  </ToastContext.Provider>;
}
