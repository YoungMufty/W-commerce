// Gemini Frames Engine - 100% Professional Vector Logo Rendering for Light Mode
// Features 10 Distinct Gemini Frame Geometries, Light-Mode Optimized Dropshadows & Contrast

export const ICON_PATHS = {
  leaves: '<path d="M 125 44 C 112 22, 80 32, 74 54 C 98 66, 120 56, 125 44 Z" fill="currentColor" /><path d="M 175 44 C 188 22, 220 32, 226 54 C 202 66, 180 56, 175 44 Z" fill="currentColor" /><path d="M 150 38 C 142 12, 158 6, 150 -2 C 142 6, 138 20, 150 38 Z" fill="currentColor" />',
  'fork-spoon': '<path d="M 132 28 C 132 16, 138 12, 138 28 L 138 50 L 132 50 Z" fill="currentColor" /><path d="M 168 28 C 168 16, 162 12, 162 28 L 162 50 L 168 50 Z" fill="currentColor" /><circle cx="150" cy="33" r="10" fill="currentColor" opacity="0.85" /><line x1="147" y1="26" x2="147" y2="34" stroke="#ffffff" stroke-width="1.5" /><line x1="153" y1="26" x2="153" y2="34" stroke="#ffffff" stroke-width="1.5" />',
  'chef-hat': '<path d="M 130 46 C 118 42, 118 26, 134 24 C 140 12, 160 12, 166 24 C 182 26, 182 42, 170 46 L 170 54 L 130 54 Z" fill="currentColor" /><rect x="132" y="48" width="36" height="4" rx="2" fill="#ffffff" opacity="0.4" />',
  burger: '<path d="M 126 38 C 126 22, 174 22, 174 38 Z" fill="currentColor" /><rect x="124" y="40" width="52" height="4" rx="2" fill="#f1c40f" /><rect x="126" y="46" width="48" height="5" rx="2.5" fill="#e67e22" /><path d="M 126 53 C 126 58, 174 58, 174 53 Z" fill="currentColor" /><circle cx="140" cy="30" r="1.5" fill="#ffffff" opacity="0.6" /><circle cx="150" cy="27" r="1.5" fill="#ffffff" opacity="0.6" /><circle cx="160" cy="30" r="1.5" fill="#ffffff" opacity="0.6" />',
  pizza: '<path d="M 150 18 L 176 56 C 160 62, 140 62, 124 56 Z" fill="currentColor" /><path d="M 122 55 C 140 62, 160 62, 178 55" stroke="#f39c12" stroke-width="4" stroke-linecap="round" fill="none" /><circle cx="145" cy="40" r="3" fill="#ffffff" opacity="0.75" /><circle cx="156" cy="48" r="3" fill="#ffffff" opacity="0.75" />',
  apple: '<path d="M 150 22 C 142 22, 134 26, 134 36 C 134 50, 144 58, 150 58 C 156 58, 166 50, 166 36 C 166 26, 158 22, 150 22 Z" fill="currentColor" /><path d="M 150 22 Q 152 14, 158 12" stroke="#27ae60" stroke-width="2.5" fill="none" stroke-linecap="round" /><path d="M 158 12 Q 164 12, 162 18 Z" fill="#27ae60" />',
  fish: '<path d="M 126 40 C 138 30, 160 30, 174 40 L 182 32 L 182 48 L 174 40 C 160 50, 138 50, 126 40 Z" fill="currentColor" /><circle cx="138" cy="38" r="2" fill="#ffffff" />',
  wheat: '<path d="M 150 16 L 150 58" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" /><ellipse cx="144" cy="26" rx="4" ry="7" transform="rotate(-30 144 26)" fill="currentColor" /><ellipse cx="156" cy="26" rx="4" ry="7" transform="rotate(30 156 26)" fill="currentColor" /><ellipse cx="144" cy="38" rx="4" ry="7" transform="rotate(-30 144 38)" fill="currentColor" /><ellipse cx="156" cy="38" rx="4" ry="7" transform="rotate(30 156 38)" fill="currentColor" />',
  pot: '<path d="M 132 36 L 168 36 L 164 54 C 164 58, 136 58, 136 54 Z" fill="currentColor" /><rect x="128" y="32" width="44" height="4" rx="2" fill="currentColor" /><path d="M 144 26 Q 146 22, 144 18 M 150 26 Q 152 20, 150 16 M 156 26 Q 158 22, 156 18" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.6" />',
  crown: '<path d="M 124 50 L 132 26 L 142 40 L 150 20 L 158 40 L 168 26 L 176 50 Z" fill="currentColor" /><circle cx="132" cy="24" r="3" fill="#ffffff" opacity="0.9" /><circle cx="150" cy="18" r="3" fill="#ffffff" opacity="0.9" /><circle cx="168" cy="24" r="3" fill="#ffffff" opacity="0.9" />',
  sparkle: '<path d="M 150 16 C 150 32, 166 32, 166 32 C 166 32, 150 32, 150 48 C 150 32, 134 32, 134 32 C 134 32, 150 32, 150 16 Z" fill="currentColor" /><circle cx="162" cy="20" r="2.5" fill="currentColor" opacity="0.75" />',
  gem: '<path d="M 134 46 L 142 26 L 158 26 L 166 46 L 150 62 Z" fill="currentColor" /><polygon points="142,26 150,46 158,26" fill="#ffffff" opacity="0.35" /><line x1="134" y1="46" x2="166" y2="46" stroke="#ffffff" stroke-width="1.5" opacity="0.4" />',
  flame: '<path d="M 150 16 C 164 28, 172 42, 164 56 C 156 62, 142 60, 140 48 C 138 42, 144 36, 147 32 C 144 35, 142 40, 144 46 C 140 40, 143 24, 150 16 Z" fill="currentColor" />',
  lightning: '<path d="M 155 16 L 136 36 L 149 36 L 143 58 L 165 32 L 151 32 Z" fill="currentColor" />',
  headphones: '<path d="M 132 46 C 132 30, 168 30, 168 46 L 170 54 C 170 58, 164 60, 162 56 L 162 48 L 138 48 L 138 56 C 136 60, 130 58, 130 54 Z" fill="currentColor" /><rect x="130" y="44" width="8" height="12" rx="4" fill="#ffffff" opacity="0.3" /><rect x="162" y="44" width="8" height="12" rx="4" fill="#ffffff" opacity="0.3" />',
  'coffee-cup': '<path d="M 134 32 L 166 32 L 162 54 C 162 58, 138 58, 138 54 Z" fill="currentColor" /><path d="M 166 36 Q 174 36, 174 43 Q 174 50, 164 50" stroke="currentColor" stroke-width="3" fill="none" /><path d="M 145 24 Q 147 18, 145 14 M 155 24 Q 157 18, 155 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.6" />',
  croissant: '<path d="M 130 48 C 130 28, 170 28, 170 48 C 162 52, 150 40, 138 52 Z" fill="currentColor" /><path d="M 142 34 Q 150 42, 158 34" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.4" />',
  barbell: '<rect x="128" y="36" width="6" height="20" rx="2" fill="currentColor" /><rect x="166" y="36" width="6" height="20" rx="2" fill="currentColor" /><rect x="122" y="40" width="56" height="5" rx="2.5" fill="currentColor" /><circle cx="150" cy="42.5" r="4" fill="#ffffff" opacity="0.4" />',
  sneaker: '<path d="M 126 50 L 138 38 L 158 38 L 172 44 L 174 52 L 126 52 Z" fill="currentColor" /><path d="M 126 52 L 174 52 L 172 56 L 126 56 Z" fill="#ffffff" opacity="0.5" />',
  paw: '<ellipse cx="150" cy="48" rx="11" ry="9" fill="currentColor" /><circle cx="135" cy="34" r="5" fill="currentColor" /><circle cx="165" cy="34" r="5" fill="currentColor" /><circle cx="145" cy="26" r="4.5" fill="currentColor" /><circle cx="155" cy="26" r="4.5" fill="currentColor" />',
  dog: '<path d="M 136 30 C 130 32, 126 44, 134 50 L 140 48 L 144 56 L 156 56 L 160 48 L 166 50 C 174 44, 170 32, 164 30 C 158 26, 142 26, 136 30 Z" fill="currentColor" /><circle cx="144" cy="38" r="2.5" fill="#ffffff" /><circle cx="156" cy="38" r="2.5" fill="#ffffff" /><polygon points="150,44 146,40 154,40" fill="#ffffff" />',
  cat: '<path d="M 132 26 L 138 36 L 162 36 L 168 26 L 168 46 C 168 56, 132 56, 132 46 Z" fill="currentColor" /><circle cx="142" cy="42" r="2.5" fill="#ffffff" /><circle cx="158" cy="42" r="2.5" fill="#ffffff" /><polygon points="150,48 147,44 153,44" fill="#ffffff" />',
  car: '<path d="M 132 46 L 140 32 L 160 32 L 168 46 L 172 52 L 128 52 Z" fill="currentColor" /><circle cx="138" cy="52" r="4.5" fill="#ffffff" stroke="currentColor" stroke-width="2" /><circle cx="162" cy="52" r="4.5" fill="#ffffff" stroke="currentColor" stroke-width="2" />',
  wrench: '<path d="M 138 24 C 138 18, 146 14, 152 18 L 148 24 L 154 28 L 160 24 C 164 30, 158 36, 152 36 L 156 56 L 148 58 L 144 36 Z" fill="currentColor" />',
  shield: '<path d="M 134 22 L 150 16 L 166 22 L 166 42 C 166 54, 150 62, 150 62 C 150 62, 134 54, 134 42 Z" fill="currentColor" /><path d="M 150 20 L 162 25 L 162 41 C 162 50, 150 56, 150 56 Z" fill="#ffffff" opacity="0.3" />',
  house: '<path d="M 150 18 L 128 36 L 134 36 L 134 56 L 166 56 L 166 36 L 172 36 Z" fill="currentColor" /><rect x="144" y="40" width="12" height="16" rx="2" fill="#ffffff" opacity="0.4" />',
  sofa: '<path d="M 132 40 L 132 54 L 168 54 L 168 40 C 168 34, 132 34, 132 40 Z" fill="currentColor" /><rect x="126" y="42" width="7" height="12" rx="3" fill="currentColor" /><rect x="167" y="42" width="7" height="12" rx="3" fill="currentColor" />',
  lamp: '<path d="M 140 22 L 160 22 L 166 40 L 134 40 Z" fill="currentColor" /><line x1="150" y1="40" x2="150" y2="56" stroke="currentColor" stroke-width="3" /><line x1="140" y1="56" x2="160" y2="56" stroke="currentColor" stroke-width="3" stroke-linecap="round" />',
  watch: '<circle cx="150" cy="38" r="15" fill="none" stroke="currentColor" stroke-width="4" /><rect x="143" y="18" width="14" height="6" rx="2" fill="currentColor" /><rect x="143" y="52" width="14" height="6" rx="2" fill="currentColor" /><line x1="150" y1="38" x2="150" y2="30" stroke="#ffffff" stroke-width="2" stroke-linecap="round" /><line x1="150" y1="38" x2="157" y2="38" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />',
  chip: '<rect x="135" y="26" width="30" height="30" rx="5" fill="currentColor" /><rect x="142" y="33" width="16" height="16" rx="2" fill="#ffffff" opacity="0.35" /><line x1="150" y1="18" x2="150" y2="26" stroke="currentColor" stroke-width="3" /><line x1="150" y1="56" x2="150" y2="64" stroke="currentColor" stroke-width="3" /><line x1="127" y1="41" x2="135" y2="41" stroke="currentColor" stroke-width="3" /><line x1="165" y1="41" x2="173" y2="41" stroke="currentColor" stroke-width="3" />',
  lipstick: '<rect x="143" y="38" width="14" height="22" rx="2" fill="currentColor" /><path d="M 145 38 L 145 26 L 155 18 L 155 38 Z" fill="#ffffff" opacity="0.85" />',
  flower: '<circle cx="150" cy="38" r="7" fill="currentColor" /><circle cx="150" cy="24" r="6" fill="currentColor" opacity="0.75" /><circle cx="150" cy="52" r="6" fill="currentColor" opacity="0.75" /><circle cx="136" cy="38" r="6" fill="currentColor" opacity="0.75" /><circle cx="164" cy="38" r="6" fill="currentColor" opacity="0.75" />',
  hanger: '<path d="M 150 22 C 150 16, 144 16, 144 22 C 144 28, 150 30, 150 36 L 128 50 L 172 50 Z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" />',
  scissors: '<circle cx="138" cy="52" r="6" fill="none" stroke="currentColor" stroke-width="3" /><circle cx="162" cy="52" r="6" fill="none" stroke="currentColor" stroke-width="3" /><line x1="142" y1="48" x2="158" y2="24" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" /><line x1="158" y1="48" x2="142" y2="24" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />',
  tshirt: '<path d="M 136 26 L 144 32 L 156 32 L 164 26 L 174 32 L 168 40 L 164 40 L 164 56 L 136 56 L 136 40 L 132 40 L 126 32 Z" fill="currentColor" />',
  shoe: '<path d="M 130 46 C 142 46, 148 36, 158 36 L 170 44 L 174 52 L 126 52 Z" fill="currentColor" />'
};

// Generates the SVG string with full Gemini frame styling calibrated for light mode
export function renderGeminiLogoSvg(logo, customTitle = null, customTagline = null, customColor = null, customSecondary = null) {
  const title = (customTitle && customTitle.trim()) || logo.name;
  const tagline = (customTagline && customTagline.trim()) || logo.tagline;
  const prim = customColor || logo.primaryColor || '#d63031';
  const sec = customSecondary || logo.secondaryColor || '#27ae60';
  const icon = ICON_PATHS[logo.iconType] || ICON_PATHS.leaves;
  const shape = logo.badgeShape || 'oval-leaves';
  const uid = 'svg_' + (logo.id || 'logo').replace(/[^a-zA-Z0-9]/g, '_');

  let titleFontSize = 42;
  if (title.length > 9) titleFontSize = 35;
  if (title.length > 13) titleFontSize = 28;
  if (title.length > 17) titleFontSize = 23;

  // Render Frame Geometry based on badgeShape
  let frameMarkup = '';

  switch (shape) {
    case 'gemini-spark':
    case 'gemini-frame':
      // Signature 4-point Gemini starburst geometry
      frameMarkup = 
        '<path d="M 150 12 C 150 68, 198 116, 280 116 C 198 116, 150 164, 150 220 C 150 164, 102 116, 20 116 C 102 116, 150 68, 150 12 Z" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<path d="M 150 16 C 150 70, 196 116, 274 116 C 196 116, 150 162, 150 216 C 150 162, 104 116, 26 116 C 104 116, 150 70, 150 16 Z" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6" />' +
        '<circle cx="150" cy="18" r="4" fill="#ffffff" /><circle cx="272" cy="116" r="4" fill="#ffffff" /><circle cx="28" cy="116" r="4" fill="#ffffff" />';
      break;

    case 'shield-crest':
      // Regal European heraldic shield
      frameMarkup = 
        '<path d="M 45 36 C 45 36, 150 20, 150 20 C 150 20, 255 36, 255 36 C 255 125, 225 180, 150 216 C 75 180, 45 125, 45 36 Z" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.35" />' +
        '<path d="M 50 40 C 50 40, 150 26, 150 26 C 150 26, 250 40, 250 40 C 250 122, 222 174, 150 210 C 78 174, 50 122, 50 40 Z" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<path d="M 60 48 C 60 48, 150 36, 150 36 C 150 36, 240 48, 240 48 C 240 118, 215 165, 150 198 C 85 165, 60 118, 60 48 Z" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.35" />';
      break;

    case 'circle-seal':
      // Luxury circular medallion with dual milled bezel ring
      frameMarkup = 
        '<circle cx="150" cy="116" r="96" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<circle cx="150" cy="116" r="92" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<circle cx="150" cy="116" r="84" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4,4" opacity="0.5" />' +
        '<circle cx="150" cy="116" r="80" fill="none" stroke="' + sec + '" stroke-width="1" opacity="0.6" />';
      break;

    case 'modern-pill':
    case 'cyber-pill':
      // Streamlined modern curved capsule/pill badge
      frameMarkup = 
        '<rect x="22" y="44" width="256" height="144" rx="72" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.35" />' +
        '<rect x="26" y="48" width="248" height="136" rx="68" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<rect x="36" y="58" width="228" height="116" rx="58" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.4" />';
      break;

    case 'hexagon-badge':
    case 'hex-shield':
      // Cybernetic precision hexagon
      frameMarkup = 
        '<polygon points="150,16 265,58 265,174 150,216 35,174 35,58" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<polygon points="150,22 258,62 258,170 150,210 42,170 42,62" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<polygon points="150,32 246,68 246,164 150,200 54,164 54,68" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="5,4" opacity="0.4" />';
      break;

    case 'diamond-badge':
      // Luxury rotated diamond crest
      frameMarkup = 
        '<polygon points="150,14 274,116 150,218 26,116" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<polygon points="150,20 266,116 150,212 34,116" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<polygon points="150,30 254,116 150,202 46,116" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.4" />';
      break;

    case 'squircle-luxe':
      // Smooth Apple/Gemini superellipse squircle
      frameMarkup = 
        '<rect x="34" y="24" width="232" height="184" rx="48" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<rect x="38" y="28" width="224" height="176" rx="44" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<rect x="46" y="36" width="208" height="160" rx="36" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.35" />';
      break;

    case 'arch-badge':
      // Vintage artisan dome arch
      frameMarkup = 
        '<path d="M 46 206 L 46 116 C 46 58, 92 24, 150 24 C 208 24, 254 58, 254 116 L 254 206 Z" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.3" />' +
        '<path d="M 50 202 L 50 116 C 50 62, 94 30, 150 30 C 206 30, 250 62, 250 116 L 250 202 Z" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<path d="M 58 194 L 58 118 C 58 70, 98 40, 150 40 C 202 40, 242 70, 242 118 L 242 194 Z" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="5,4" opacity="0.35" />';
      break;

    case 'oval-leaves':
    default:
      // Organic Foodies Fresh oval badge with prominent top leafy crest
      frameMarkup = 
        '<ellipse cx="150" cy="116" rx="142" ry="86" fill="none" stroke="' + prim + '" stroke-width="4" opacity="0.35" />' +
        '<ellipse cx="150" cy="116" rx="136" ry="80" fill="url(#' + uid + '_badgeGrad)" stroke="#ffffff" stroke-width="6.5" />' +
        '<ellipse cx="150" cy="116" rx="126" ry="70" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.4" />';
      break;
  }

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 240" width="100%" height="100%">' +
    '<defs>' +
      // Rich saturated multi-stop badge gradient
      '<linearGradient id="' + uid + '_badgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
        '<stop offset="0%" stop-color="' + prim + '" />' +
        '<stop offset="65%" stop-color="' + prim + '" />' +
        '<stop offset="100%" stop-color="#0f172a" stop-opacity="0.45" />' +
      '</linearGradient>' +
      // Tagline ribbon gradient
      '<linearGradient id="' + uid + '_ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
        '<stop offset="0%" stop-color="' + sec + '" stop-opacity="0.95" />' +
        '<stop offset="50%" stop-color="' + sec + '" />' +
        '<stop offset="100%" stop-color="' + sec + '" stop-opacity="0.9" />' +
      '</linearGradient>' +
      // Specular rim gradient
      '<linearGradient id="' + uid + '_rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.75" />' +
        '<stop offset="100%" stop-color="' + prim + '" stop-opacity="0.15" />' +
      '</linearGradient>' +
      // Soft ambient light-mode drop shadow
      '<filter id="' + uid + '_dropShadow" x="-20%" y="-20%" width="140%" height="140%">' +
        '<feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.16" />' +
      '</filter>' +
      // High-contrast 3D text drop shadow
      '<filter id="' + uid + '_textShadow" x="-20%" y="-20%" width="140%" height="140%">' +
        '<feDropShadow dx="1.5" dy="3.5" stdDeviation="1.5" flood-color="#0f172a" flood-opacity="0.7" />' +
      '</filter>' +
    '</defs>' +
    '<g filter="url(#' + uid + '_dropShadow)">' +
      frameMarkup +
      // Central icon emblem
      '<g color="' + prim + '" transform="translate(0, -6)">' + icon + '</g>' +
      // 3D Script / Impact Brand Title
      '<text x="150" y="126" text-anchor="middle" font-family="Impact, Arial Black, Montserrat, sans-serif" font-weight="900" font-size="' + titleFontSize + '" fill="#ffffff" letter-spacing="0.5" filter="url(#' + uid + '_textShadow)" transform="rotate(-1.5 150 126)">' + title + '</text>' +
      // Tagline Ribbon Banner
      '<path d="M 85 146 C 128 136, 172 136, 215 146 C 230 172, 212 186, 198 186 C 150 178, 110 178, 102 186 C 88 186, 70 170, 85 146 Z" fill="url(#' + uid + '_ribbonGrad)" stroke="#ffffff" stroke-width="2.8" />' +
      '<text x="150" y="170" text-anchor="middle" font-family="Segoe UI, Inter, Arial, sans-serif" font-weight="900" font-size="17" fill="#ffffff" letter-spacing="1" text-transform="uppercase">' + tagline + '</text>' +
    '</g>' +
  '</svg>';
}
