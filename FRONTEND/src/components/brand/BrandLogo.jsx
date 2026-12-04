import React from 'react';
import { Image } from 'react-native';
import { getBrandLogoUri, LOGO_ASPECT } from '../../constants/brandLogos';

/**
 * Renders the signed-in establishment's logo.
 *
 * The artwork is an inline SVG data URI, so it stays sharp at any size and needs
 * no bundled image files. Pass `brand` (from constants/branding.js) and the
 * desired pixel height; the width follows the logo's aspect ratio.
 */
export default React.memo(function BrandLogo({ brand, height = 36, style }) {
  const logoKey = brand?.logo || 'stc';
  const aspect = LOGO_ASPECT[logoKey] || 1;
  const label = `${brand?.name || 'KM100'} logo`;

  return (
    <Image
      source={{ uri: getBrandLogoUri(logoKey) }}
      style={[{ height, width: Math.round(height * aspect) }, style]}
      resizeMode="contain"
      accessibilityLabel={label}
      alt={label}
    />
  );
});
