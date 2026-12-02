export const BRANDING_ASSETS = {
  logo: '/assets/branding/fivem-logo.png',
  headerSkyline: '/assets/branding/header-skyline.png',
  sidebarLosSantos: '/assets/branding/sidebar-los-santos.png',
  dashboardBg: '/assets/background/Background.png'
};

export function getIconUrl(assetName = 'resource-crate.png') {
  return `/assets/icons/${assetName}`;
}

export function getWeaponUrl(assetName = 'Wrench-GTAV.png') {
  return `/assets/weapon/${assetName}`;
}
