import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bernardo.baldeacao',
  appName: 'Baldeação',
  webDir: 'dist',
  backgroundColor: '#5B4B8A',
  plugins: {
    SystemBars: { hidden: true, initialViewportFitValueHint: 'cover' },
  },
};

export default config;
