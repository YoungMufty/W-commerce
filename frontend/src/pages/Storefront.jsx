import React from 'react';
import StorefrontRouter from '../components/storefront/StorefrontRouter';

/**
 * Storefront page wrapper
 * Renders the full unified storefront design from project 12 (StorefrontRouter + UnifiedPortfolio)
 * Supports dynamic SVG and graphic banners, full-screen banner lightbox, verified merchant badges,
 * rating summaries, live category filtering, banning risk transparency, and floating cart checkout.
 */
const Storefront = (props) => {
    return <StorefrontRouter {...props} />;
};

export default Storefront;
