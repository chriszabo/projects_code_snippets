import { motion } from "framer-motion";
import { HashLoader } from "react-spinners";

export function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <HashLoader color="#3b82f6" size={60} />
      </motion.div>
    </div>
  );
}
