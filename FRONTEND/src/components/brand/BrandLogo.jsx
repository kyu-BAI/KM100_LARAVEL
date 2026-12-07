import React from 'react';
import { Image, View } from 'react-native';
import { Building2 } from 'lucide-react';
import { getBrandLogoUri, LOGO_ASPECT } from '../../constants/brandLogos';
import { DEFAULT_BRAND } from '../../constants/branding';
import { RADIUS } from '../../styles/themeStyles';

/**
 * Renders the active establishment's logo.
 *
 * Branch establishments render their official PNG logo.
 * When Admin is viewing "All Companies" (km100), renders a clean corporate icon
 * badge instead of defaulting to STC's seal.
 */
export default React.memo(function BrandLogo({ brand, height = 36, style }) {
  const logoKey = brand?.logo || 'km100';
  const p = brand?.palette || DEFAULT_BRAND.palette;

  if (logoKey === 'km100') {
    const iconSize = Math.max(16, Math.round(height * 0.56));
    return (
      <View
        style={[
          {
            width: height,
            height,
            borderRadius: RADIUS.sm,
            backgroundColor: p.soft,
            borderWidth: 1,
            borderColor: p.softBorder,
            alignItems: 'center',
            justifyContent: 'center'
          },
          style
        ]}
        accessibilityLabel={`${brand?.name || 'KM100'} logo`}
      >
        <Building2 size={iconSize} color={p.primary} />
      </View>
    );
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
