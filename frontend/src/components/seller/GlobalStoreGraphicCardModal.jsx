import React from 'react';
import { useQRStore } from '../../store/qrStore';
import StoreGraphicCardModal from './StoreGraphicCardModal';

export default function GlobalStoreGraphicCardModal() {
  const { isGraphicFlyerOpen, graphicFlyerPayload, closeGraphicFlyer } = useQRStore();

  if (!isGraphicFlyerOpen) return null;

  const rawStore = graphicFlyerPayload?.store || graphicFlyerPayload || {};
  const explicitStoreUrl = graphicFlyerPayload?.storeUrl || rawStore?.storeUrl || graphicFlyerPayload?.storeConfig?.storeUrl || '';

  return (
    <StoreGraphicCardModal
      isOpen={isGraphicFlyerOpen}
      onClose={closeGraphicFlyer}
      store={{ ...rawStore, storeUrl: explicitStoreUrl || rawStore.storeUrl }}
      storeConfig={{ ...(graphicFlyerPayload?.storeConfig || {}), storeUrl: explicitStoreUrl }}
      storeUrl={explicitStoreUrl}
      initialTemplateId={graphicFlyerPayload?.templateId || 'gourmet-chef-1'}
    />
  );
}
