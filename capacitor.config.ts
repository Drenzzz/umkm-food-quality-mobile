import type { CapacitorConfig } from "@capacitor/cli"


const config: CapacitorConfig = {
  appId: "com.drenzzz.foodqcheck",
  appName: "Food Q Check",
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
}


export default config
