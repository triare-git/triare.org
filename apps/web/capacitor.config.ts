import type { CapacitorConfig } from '@capacitor/cli'

// Android and iOS projects are added in phase 3 (phone fix loop).
const config: CapacitorConfig = {
  appId: 'org.triare.app',
  appName: 'Triare',
  webDir: 'dist',
}

export default config
