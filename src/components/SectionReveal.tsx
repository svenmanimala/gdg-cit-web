import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

interface SectionRevealContextValue {
  isVisible: boolean;
}

const SectionRevealContext = createContext<SectionRevealContextValue>({
  isVisible: true,
});

interface SectionRevealProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  staggerChildren?: number;
  delayChildren?: number;
}

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: (custom: { staggerChildren: number; delayChildren: number }) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.62,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: custom.staggerChildren,
      delayChildren: custom.delayChildren,
    },
  }),
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.54,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

/**
 * Main-layout IntersectionObserver wrapper that observes when a major page
 * section enters the viewport and triggers staggered Framer Motion fade-in
 * and slide-up choreography across the section and its RevealItem children.
 */
export const SectionReveal: React.FC<SectionRevealProps> = ({
  id,
  children,
  className = '',
  threshold = 0.08,
  rootMargin = '0px 0px -60px 0px',
  staggerChildren = 0.085,
  delayChildren = 0.06,
}) => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(Boolean(prefersReduced));

  useEffect(() => {
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced, threshold, rootMargin]);

  return (
    <SectionRevealContext.Provider value={{ isVisible }}>
      <motion.div
        ref={sectionRef}
        id={id}
        data-section-reveal="true"
        data-revealed={isVisible ? 'true' : 'false'}
        variants={containerVariants}
        custom={{ staggerChildren, delayChildren }}
        initial={prefersReduced ? 'visible' : 'hidden'}
        animate={isVisible ? 'visible' : 'hidden'}
        className={className}
      >
        {children}
      </motion.div>
    </SectionRevealContext.Provider>
  );
};

interface RevealItemProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Staggered child block synced to its enclosing SectionReveal IntersectionObserver.
 */
export const RevealItem: React.FC<RevealItemProps> = ({
  children,
  className = '',
}) => {
  const { isVisible } = useContext(SectionRevealContext);
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={itemVariants}
      animate={isVisible ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
};
