import React from 'react';
import { Image } from 'react-native';
import { getBrandLogoUri, LOGO_ASPECT } from '../../constants/brandLogos';

/**
 * Renders the active establishment's logo.
 *
 * Branch establishments render their official PNG logo.
 * When Admin is viewing "All Companies" (km100), renders a clean corporate icon
 * badge instead of defaulting to STC's seal.
 */
export default React.memo(function BrandLogo({ brand, height = 36, style }) {
  const logoKey = brand?.logo || 'km100';

  if (logoKey === 'km100') {
    return null;
  }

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
