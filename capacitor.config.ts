import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.prettykitty.nightbite',
  appName: 'NightBite',
  webDir: 'public',
  server: {
    url: 'https://prettykitty-playground-qut144ojp-pretty-kitty.vercel.app',
    cleartext: true
  }
};

export default config;