import React from 'react';
import { motion } from 'framer-motion';
import OpenSlugLogo from '../shared/OpenSlugLogo';

export const WLoadingManager = ({ type = 'spinner', text = 'Loading OpenSlug...', className = '' }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className={`flex flex-col items-center justify-center p-8 ${className}`}
    >
      <OpenSlugLogo size="4x" isLoading={true} loadingText={text} />
    </motion.div>
  );
};
export default WLoadingManager;
