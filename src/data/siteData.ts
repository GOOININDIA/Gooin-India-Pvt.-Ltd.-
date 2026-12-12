export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface HighlightItem {
  icon: string;
  label: string;
}

export interface FeatureItem {
  icon: string;
  title: string;
  description: string;
}

export interface AppPreviewItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export interface DownloadChannel {
  id: string;
  name: string;
  icon: string;
  badge: string;
  description: string;
  ctaLabel: string;
  href?: string;
  comingSoon?: boolean;
}

export interface LocationDetail {
  label: string;
  value: string;
  tabular?: boolean;
}

export interface CoreValueItem {
  icon: string;
  title: string;
  description: string;
}

export interface SocialChannel {
  id: 'facebook' | 'instagram' | 'telegram-channel' | 'telegram-group';
  name: string;
  shortName: string;
  description: string;
  href: string;
}

export const BRAND_ASSETS = {
  logoLight:
    'https://lh3.googleusercontent.com/aida/ALJJyrCi7pzkb3wA4nlDXpysMQ9lKHv-eZ90-fLj8djSz9RZjI-czGBDDvIPh_dRd4BFBS67lMxkoC8-sUte4Kd4tHOaLkELxhK4nU7ZEIk5oJfDFFxTq1LvCCNI-nVY0QyG16OB3cX1U68luH9fzW5QGu8AaVcQXhPRzmwoyz2aEnX7TqVn5CTEvT9m_gcUvVmH19vVCyOMIr_uPzXjrfLZI6PePODIdqLzxejqlSZvAZ4bEcbcjaGs9df6OLaq',
  logoDark:
    'https://lh3.googleusercontent.com/aida/ALJJyrC8ZR3Ph81x032FqbZ9aocwjhgxqjTle4z9_C57k22US92M9xwZksYTvEH5AH7K5hg7VvZnSvu95js1M6e63R6d0vkwsCsBeZxoCwpDMGRNLlYHKsJZFT9uBPERY9xVVkgZhJYUbZBsOyf-vXMTfd8ZQ1G_slNv0PONMaIGOlGxYwxpavO-lw0PUuJZiXtGA_6EZetLAGP8Oyj1UchIHYtBDOBJDZ4mCU1DR5tjvRL8WSi8rQLS7Hinmkr5',
  fazaLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrBNDIu7mjiCX6AWsr0mrRFzmN8rW1TnTIy_bkyNJR-MEYCOjgWRIYDRgzcktUafMyKEC9fhzkqnHSOZIlzQ-4H3imk5hqB-pcVqH3UfQC0F7AP_p1Uff8j62pCgIQxS10-FObmRUBoZFbjKsUGNUZoIsAlcDWFEcOjk52nNYfBHU8qXhRn9fNw-Yw0uwp9cf80AldHhi1i4WUsxcMtymEoTNScbqybP8r49UkXRKJEmCPCoWNFiel7aywv6',
};

export const CONTACT_EMAIL = 'heyrajbir.me@gmail.com';

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'product', label: 'Our Product', href: '#product' },
  { id: 'download', label: 'Download', href: '#download' },
  { id: 'about', label: 'About Us', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const FOOTER_QUICK_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About Us', href: '#about' },
  { id: 'product', label: 'Our Product', href: '#product' },
  { id: 'download', label: 'Download', href: '#download' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const HERO_HIGHLIGHTS: HighlightItem[] = [
  { icon: 'play_circle', label: 'FAZA Player Official' },
  { icon: '4k', label: 'HW-Accelerated 4K' },
  { icon: 'android', label: 'Built for Android' },
];

export const PRODUCT_FEATURES: FeatureItem[] = [
  {
    icon: 'speed',
    title: 'Fluid 4K Playback',
    description:
      'Hardware-accelerated video engine engineered for zero-stutter high-resolution playback.',
  },
  {
    icon: 'touch_app',
    title: 'Intuitive Gestures',
    description:
      'Effortless swipe controls for brightness, volume, and frame-accurate seeking.',
  },
  {
    icon: 'subtitles',
    title: 'Multi-Format Ready',
    description:
      'Supports modern video containers, dual audio tracks, and synchronized subtitles out of the box.',
  },
  {
    icon: 'battery_charging_full',
    title: 'Lightweight & Efficient',
    description:
      'Minimalist footprint built for fast launch times and extended mobile battery life.',
  },
];

export const APP_PREVIEWS: AppPreviewItem[] = [
  {
    id: 'video-folders',
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCgmFmsYxhh7FSpymwNdm4ccxILqTpSQQrfrSoqZT8ubFJDEuGmHlgr1s1yPkrT8R4tqVGc9JSBpEvQ-qIzuT1By3Kk-Tr4zHXVDFtZS-MbMRHpSJgM0frGyxvxcFounYiDt4SQQ6T3tnTcWMnYGN3I2jOUHyWOPlJHZhOSZ-ReZCPLaMGCtkYPm2KXRO_yR7MjA6lrXhhF-TqgHGoDMUcaNO7c9NhMWQxzIsMev3EvdrX9OBasoukd0t8',
    alt: 'FAZA Player Preview — Organize and Play Every Video',
    caption: 'Video Folders & Playback',
  },
  {
    id: 'custom-themes',
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrAhugVoq_LfZrAoaZi9-4Kmn4TnuHm2y4S1dgPBf6LxYifhMNsLAZv2pxcxtwhdYgrZuu6YS3xK0gG9mIl3C5G2cyx0NuJZPLVQRzlShHFGY0M8XJVbiCMgBe6Qo-VLbAeIsl8OxhwmvGJZj06TQ94i_tf8Y0UEwc9HvJD-vAbHACFtLhQg4aC4QXOwkNBT6zD66BE6f_IY6ytcPOxo7J96rknfoIKxjwBc-c-dLJpzkAvFvLXMbdEKO38',
    alt: 'FAZA Player Preview — Custom Themes and HW Playback',
    caption: 'Custom Themes & HW Settings',
  },
  {
    id: 'smart-tools',
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCHesmo0FM5yjEk_ECFkjsqApHkSLcquyOsNwv8ng5gJy8lAm5O60pCUgt8McBmAxI3nC0MIIMv6ADoEmB_OFxJh-PpoRQSyrH5hpNamCQi4kx4AAomzQqOwJCURL_p72HNcs5zk2P2i2fXxWzIHuCzoE3s03-MFxYpg56XDuzh2txT1CmxkR3-YSE6hA3QIYb7xsoZcvQhpOfut7T0RF_cdbSPYdlIOY5scZuABpRYiI2GYL3Ja23S_4C1',
    alt: 'FAZA Player Preview — Smart Utilities Built Right In',
    caption: 'Smart Tools & Utilities',
  },
  {
    id: 'online-local-music',
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrBhz0DQ1XdFib1Lnvb7DtDVsA4jKLTfTQQ9zT4dcZm9dq_pXVzpCbbxkzCjVK7c8xC655c-mqw0dTUhJhcW_Sux0v-42fcz2OwLNRgGItrUYrj0gWXJ7tfTyDk-eIMshWXVZXwensN4mw1FOKz4GAYHo0KaBnatK6GEUJv568ERswS9_ia0CzbY6HjW7G95_Cu_UcK3aQQmSspO_ciEQNyvlV7rjEq2A0SZZWAxRY6JHvfAdsIcXHwL53w',
    alt: 'FAZA Player Preview — Stream Online or Play Local Music',
    caption: 'Online & Local Music',
  },
];

export const DOWNLOAD_CHANNELS: DownloadChannel[] = [
  {
    id: 'github',
    name: 'GitHub',
    icon: 'code',
    badge: 'Official Repo',
    description:
      'Access official source builds, release notes, and APK packages directly on GitHub.',
    ctaLabel: 'Download on GitHub',
    href: 'https://github.com/GOOININDIA/FAZA-Player.git',
  },
  {
    id: 'orion-store',
    name: 'ORION STORE',
    icon: 'storefront',
    badge: 'Verified',
    description:
      'Get the latest verified FAZA Player Android package through the ORION STORE distribution channel.',
    ctaLabel: 'Get on ORION STORE',
    href: 'https://github.com/GOOININDIA/FAZA-Player.git',
  },
  {
    id: 'google-play',
    name: 'Google Play Store',
    icon: 'shop',
    badge: 'Coming Soon',
    description:
      'Official Google Play Store release is currently in preparation for effortless automatic updates.',
    ctaLabel: 'Coming Soon',
    comingSoon: true,
  },
];

export const OFFICIAL_LOCATION: LocationDetail[] = [
  { label: 'HOME :', value: 'Garhbeta' },
  { label: 'DISTRICT :', value: 'Paschim Madinipur' },
  { label: 'STATE :', value: 'West Bengal' },
  { label: 'COUNTRY :', value: 'India' },
  { label: 'PIN :', value: '721121', tabular: true },
];

export const CORE_VALUES: CoreValueItem[] = [
  {
    icon: 'lightbulb',
    title: 'Innovation',
    description:
      'Exploring modern architectures to build forward-looking digital tools that solve everyday problems.',
  },
  {
    icon: 'verified',
    title: 'Quality',
    description:
      'Rigorous engineering standards that ensure reliability, speed, and stability across every device.',
  },
  {
    icon: 'devices',
    title: 'User Experience',
    description:
      'Clean, intuitive interfaces designed around real human workflows without unnecessary clutter.',
  },
  {
    icon: 'update',
    title: 'Continuous Improvement',
    description:
      'Listening to our community and iterating rapidly to deliver meaningful updates and refinements.',
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    shortName: 'Facebook',
    description: 'Follow GOOIN INDIA updates and company announcements.',
    href: 'https://www.facebook.com/share/19FaM44r4D/',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    shortName: 'Instagram',
    description: '@gooin_india — Product previews and design highlights.',
    href: 'https://www.instagram.com/gooin_india?hvrq=dnA0MDg0N2JuNWo=',
  },
  {
    id: 'telegram-channel',
    name: 'Telegram Channel',
    shortName: 'Telegram',
    description: 'Official FAZA Player release announcements and changelogs.',
    href: 'https://telegram.me/fazaplayer',
  },
  {
    id: 'telegram-group',
    name: 'Discussion Group',
    shortName: 'Discussion Group',
    description:
      'Join the Telegram community chat to share feedback and connect with users.',
    href: 'https://telegram.me/faza_player',
  },
];
