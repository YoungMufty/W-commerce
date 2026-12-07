import React from 'react';
import { Outlet } from 'react-router-dom';
import SellerPortalShell from './SellerPortalShell';

export const SellerShell = ({ children, className = '' }) => {
  return (
    <SellerPortalShell className={`sellershell ${className}`}>
      {children || <Outlet />}
    </SellerPortalShell>
  );
};
export default SellerShell;
