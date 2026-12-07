import React from 'react';
import GXIcon from '../../shared/assets/GXIcon';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useQRStore } from '../../../store/qrStore';

const CapsuleButton = ({ label, icon, onClick, isBlue, isItalic, colorClass, iconColorClass }) => {
  let textClass = 'text-[var(--text-main)]';
  let iClass = 'text-[var(--text-main)]';
  
  const isPerformance = label === 'Performance';
  const isActive = Boolean(isBlue);
  const isUpgrade = label === 'Upgrade Plan';
  const isLogout = label === 'Logout';

  if (isActive) {
    textClass = 'text-lime-700 dark:text-lime-300 font-bold';
    iClass = 'text-lime-600 dark:text-lime-400';
  } else if (isUpgrade) {
    textClass = 'text-amber-500';
    iClass = 'text-amber-500';
  } else if (isLogout) {
    textClass = 'text-[#e33b42]';
    iClass = 'text-[#e33b42]';
  } else if (colorClass) {
    textClass = colorClass;
  }
  
  if (iconColorClass) {
    iClass = iconColorClass;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full min-h-[44px] py-2.5 px-3.5 flex items-center gap-3 text-left cursor-pointer group transition-all duration-200 ease-out flex-shrink-0 rounded-2xl hover:scale-[1.015] active:scale-[0.985] ${
        isActive
          ? 'nue-glass-pill shadow-[var(--neu-shadow-sm)]'
          : 'nue-glass-btn'
      }`}
    >
      <div 
        className={`w-4 h-4 flex items-center justify-center shrink-0 ${iClass} [&>svg]:w-[14px] [&>svg]:h-[14px] [&>svg]:stroke-[1.6] [&>svg]:fill-none`}
      >
        {icon}
      </div>
      <span 
        className={`text-xs flex-1 min-w-0 whitespace-normal leading-snug text-left ${textClass} ${isPerformance ? 'italic font-semibold' : 'font-semibold'}`}
        style={{
          fontFamily: isPerformance ? 'Georgia, "Times New Roman", serif' : undefined,
        }}
      >
        {label}
      </span>
    </button>
  );
};

const DashboardSidebar = ({ 
  tabs, 
  activeTab, 
  setActiveTab, 
  isSidebarOpen, 
  setIsSidebarOpen, 
  user, 
  storeConfig,
  handleLogout 
}) => {
  const navigate = useNavigate();
  const { openGraphicFlyer } = useQRStore();
  return (
    <aside
      className={`fixed lg:sticky top-[calc(env(safe-area-inset-top,0px)+4.75rem)] lg:top-20 lg:mt-4 h-[calc(100dvh-env(safe-area-inset-top,0px)-5.5rem)] lg:h-[calc(100vh-6.5rem)] left-2 lg:left-0 z-[60] w-[292px] sm:w-[300px] transform transition-transform duration-300 ease-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-[110%]'} lg:translate-x-0 flex-shrink-0`}
    >
      <div className="neu-panel px-4 sm:px-5 pt-6 pb-5 rounded-3xl h-full flex flex-col">
        
        <div className="flex w-full justify-between items-start mt-1 mb-5 pb-5 border-b border-[var(--border-color)] relative">
          <div className="flex flex-col items-center w-full">
            <div className={`w-16 h-16 bg-[var(--bg-primary)] shadow-[var(--neu-shadow-sm)] text-[var(--text-main)] rounded-2xl mb-4 flex items-center justify-center text-xl font-bold ${user?.isVerified ? 'border-2 border-lime-500' : ''}`}>
              {(user?.fullName || 'S').substring(0, 2).toUpperCase()}
            </div>
            <h3 className="font-bold text-[var(--text-main)] tracking-tight text-lg text-center px-2">{user?.fullName || 'Seller'}</h3>
            <p className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${user?.isVerified ? 'bg-lime-500 animate-pulse' : 'bg-amber-500'}`}></span> {user?.isVerified ? 'Store Online' : 'Unverified'}
            </p>
          </div>
          
          <button 
            type="button"
            onClick={() => setIsSidebarOpen(false)} 
            className="lg:hidden absolute right-0 top-0 p-2 rounded-full neu-button text-[var(--text-main)]"
          >
            <GXIcon name="shared.close" size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-2 flex-1 overflow-y-auto overscroll-contain px-1 hide-scrollbar pb-4 pt-1">
          {tabs.map((tab) => (
            <CapsuleButton 
              key={tab.id}
              label={tab.label}
              icon={<GXIcon name={tab.iconName} size={14} />}
              onClick={() => { setActiveTab(tab.id); setIsSidebarOpen(false); }}
              isBlue={activeTab === tab.id}
            />
          ))}
        </nav>

        <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex flex-col gap-2.5 px-1 pb-6">
          <CapsuleButton
            label="Promo Flyer Card"
            icon={<Sparkles size={14} className="text-red-500" />}
            onClick={() => {
              const sellerSlug = storeConfig?.portfolioSlug || user?.username || user?.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || user?.id || '';
              const specificStoreUrl = sellerSlug ? `${window.location.origin}/store/${sellerSlug}` : `${window.location.origin}`;
              openGraphicFlyer({
                store: {
                  id: user?.id,
                  storeName: storeConfig?.storeName || user?.storeName || user?.fullName || 'My Store',
                  slug: sellerSlug,
                  storeUrl: specificStoreUrl,
                  logoUrl: storeConfig?.logoUrl || user?.avatarUrl,
                  bannerUrl: storeConfig?.bannerUrl || user?.bannerUrl,
                  phone: storeConfig?.whatsappNumber || user?.phone
                },
                storeConfig: {
                  ...(storeConfig || {}),
                  storeUrl: specificStoreUrl
                },
                storeUrl: specificStoreUrl
              });
              setIsSidebarOpen(false);
            }}
            colorClass="text-red-500 font-bold"
            iconColorClass="text-red-500"
          />
          <CapsuleButton
            label="Upgrade Plan"
            icon={<GXIcon name="shared.star" size={14} />}
            onClick={() => navigate('/seller/subscription')}
            colorClass="text-amber-500"
            iconColorClass="text-amber-500"
          />
          <CapsuleButton
            label="Logout"
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>}
            onClick={handleLogout}
            colorClass="text-red-500"
            iconColorClass="text-red-500"
          />
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
