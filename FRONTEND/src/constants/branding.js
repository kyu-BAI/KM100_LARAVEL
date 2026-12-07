/**
 * Per-establishment branding.
 *
 * Each KM100 establishment (PETC, Knoah Mari, Red Goose, STC) has its own logo
 * and colour palette. The palette is fed into createStyles() so the whole shell
 * (header, sidebar, buttons, tabs, badges, modals) adopts the establishment's
 * colours once a user signs in.
 *
 * Colors are sampled from the official logos:
 *   PETC        navy #223C87 + orange #F58220
 *   Knoah Mari  teal #3E8C9B
 *   Red Goose   red  #E2231A
 *   STC / KM100 charcoal #3C3C3B + orange #F58220
 */

export const BRANDS = {
  // Corporate / admin default — all branches, keeps the original orange identity.
  km100: {
    key: 'km100',
    name: 'KM100',
    subtitle: 'All Companies',
    logo: 'km100',
    palette: {
      primary: '#F58220',
      primaryDark: '#D96A12',
      primaryLight: '#FF9C4D',
      soft: '#FEF3EB',
      softBorder: '#FCD3B4',
      rgb: '245, 130, 32',
      accent: '#F58220',
      onPrimary: '#252525',
      onDark: '#FFB067'
    }
  },

  petc: {
    key: 'petc',
    name: 'KM100 Private Emission Training Center',
    subtitle: 'PETC',
    logo: 'petc',
    palette: {
      primary: '#223C87',
      primaryDark: '#192D68',
      primaryLight: '#3E5AAA',
      soft: '#EDF1FA',
      softBorder: '#C2CEE9',
      rgb: '34, 60, 135',
      accent: '#F58220',
      onPrimary: '#FFFFFF',
      onDark: '#A9BCEC'
    }
  },

  knoahMari: {
    key: 'knoahMari',
    name: 'Knoah Mari',
    subtitle: 'Knoah Mari Branch',
    logo: 'knoahMari',
    palette: {
      primary: '#2E6C78',
      primaryDark: '#22525C',
      primaryLight: '#3E8C9B',
      soft: '#EAF5F7',
      softBorder: '#BCDDE3',
      rgb: '46, 108, 120',
      accent: '#3E8C9B',
      onPrimary: '#FFFFFF',
      onDark: '#93D8E4'
    }
  },

  redGoose: {
    key: 'redGoose',
    name: 'Red Goose',
    subtitle: 'Red Goose Branch',
    logo: 'redGoose',
    palette: {
      primary: '#E2231A',
      primaryDark: '#B41B13',
      primaryLight: '#F04A42',
      soft: '#FDEDEC',
      softBorder: '#F8C4C0',
      rgb: '226, 35, 26',
      accent: '#E2231A',
      onPrimary: '#FFFFFF',
      onDark: '#FFA79F'
    }
  },

  stc: {
    key: 'stc',
    name: 'KM100 Skills and Training Center, Inc.',
    subtitle: 'STC',
    logo: 'stc',
    palette: {
      primary: '#3C3C3B',
      primaryDark: '#242423',
      primaryLight: '#5A5A58',
      soft: '#F1F1F0',
      softBorder: '#D6D6D4',
      rgb: '60, 60, 59',
      accent: '#F58220',
      onPrimary: '#FFFFFF',
      onDark: '#FFB067'
    }
  }
};

// Used before sign-in and for admin accounts (they span every establishment).
export const DEFAULT_BRAND = BRANDS.km100;

/**
 * Maps the branch text stored on an account (department / assignedBranch / branch)
 * to a brand key. Admins and unscoped accounts fall back to the corporate brand.
 */
export function resolveBrandKey(user) {
  if (!user) return DEFAULT_BRAND.key;
  const role = (user.role || '').toLowerCase();
  const scope = `${user.assignedBranch || ''} ${user.branch || ''} ${user.department || ''}`.toLowerCase();

  if (scope.includes('knoah')) return BRANDS.knoahMari.key;
  if (scope.includes('red goose') || scope.includes('redgoose') || scope.includes('red_goose')) return BRANDS.redGoose.key;
  if (scope.includes('stc') || scope.includes('training center')) return BRANDS.stc.key;
  if (scope.includes('petc') || scope.includes('emission')) return BRANDS.petc.key;
  if (scope.includes('all') || role === 'admin' || role === 'superadmin') return DEFAULT_BRAND.key;
  return DEFAULT_BRAND.key;
}

export function getBrandForUser(user) {
  return BRANDS[resolveBrandKey(user)] || DEFAULT_BRAND;
}

/**
 * Resolves the active brand for the current workspace view.
 * Branch employees always keep their assigned branch brand.
 * Admins see the neutral KM100 corporate brand on "All Inventory Files" / Admin Portal,
 * and dynamically switch to the selected branch's logo & palette when browsing a branch folder.
 */
export function getBrandForContext(user, activeNav, currentPage, adminCompany = 'all') {
  const baseBrand = getBrandForUser(user);
  if (!user) return baseBrand;

  const role = (user.role || '').toLowerCase();
  const scope = `${user.assignedBranch || ''} ${user.branch || ''} ${user.department || ''}`.toLowerCase();
  const isAllScopeAdmin = role === 'admin' || role === 'superadmin' || user.isAdmin === true || scope.includes('all');

  if (!isAllScopeAdmin || currentPage === 'admin') {
    return baseBrand;
  }

  if (adminCompany && adminCompany !== 'all' && BRANDS[adminCompany]) {
    return BRANDS[adminCompany];
  }

  if (!activeNav || activeNav.type === 'all') {
    return baseBrand;
  }

  const navScope = `${activeNav.subCategory || ''} ${activeNav.type || ''} ${activeNav.label || ''}`.toLowerCase();
  if (navScope.includes('knoah')) return BRANDS.knoahMari;
  if (navScope.includes('red-goose') || navScope.includes('red goose') || navScope.includes('redgoose')) return BRANDS.redGoose;
  if (navScope.includes('stc')) return BRANDS.stc;
  if (navScope.includes('petc')) return BRANDS.petc;

  return baseBrand;
}
