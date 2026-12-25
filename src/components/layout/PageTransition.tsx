"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

/**
 * Fades each page in. There is no fade out on purpose: AnimatePresence waits for every animated
 * element inside the page before showing the next one, and the launcher's tabs (layoutId) kept it
 * waiting, so the page stayed black for seconds.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [firstPath] = useState(pathname);
  const [moved, setMoved] = useState(false);
  if (!moved && pathname !== firstPath) setMoved(true);

  return (
    <motion.div
      key={pathname}
      initial={moved ? { opacity: 0, filter: "blur(6px)" } : false}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
