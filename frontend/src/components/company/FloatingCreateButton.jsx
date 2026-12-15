import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaPlus, FaInbox, FaLightbulb, FaTimes } from "react-icons/fa";

const FloatingCreateButton = ({ onCreateFeedback, onCreateFeature }) => {
  const [open, setOpen] = useState(false);

  const options = [
    { label: "New Feedback", icon: <FaInbox />, action: () => { onCreateFeedback?.(); setOpen(false); } },
    { label: "New Feature", icon: <FaLightbulb />, action: () => { onCreateFeature?.(); setOpen(false); } },
  ];

  return (
    <div className="fixed z-50 flex flex-col items-end gap-3" style={{
      bottom: "calc(var(--support-chat-bottom, 16px) + var(--support-chat-size, 56px) + 12px)",
      right: "var(--support-chat-right, 16px)",
    }}>
      <AnimatePresence>
        {open && options.map((opt, i) => (
          <motion.button
            key={opt.label}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ delay: i * 0.05 }}
            onClick={opt.action}
            className="ff-button"
          >
            {opt.icon}
            {opt.label}
          </motion.button>
        ))}
      </AnimatePresence>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close create menu" : "Open create menu"}
        aria-expanded={open}
        className="ff-button ff-button-primary w-12 h-12 shadow-xl text-lg"
      >
        {open ? <FaTimes /> : <FaPlus />}
      </motion.button>
    </div>
  );
};

export default FloatingCreateButton;
