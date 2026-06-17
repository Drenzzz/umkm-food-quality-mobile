import type { CapacitorConfig } from "@capacitor/cli"


const config: CapacitorConfig = {
  appId: "com.drenzzz.foodqcheck",
  appName: "FoodQCheck",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  android: {
    backgroundColor: "#f4eadb",
    allowMixedContent: false,
    intentFilter: [
      {
        action: "VIEW",
        data: [
          { scheme: "foodqcheck" },
        ],
        autoVerify: true,
      },
    ],
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: "#f4eadb",
      showSpinner: false,
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
    },
  },
}


export default config
