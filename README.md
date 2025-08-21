# 📱 Project Setup Guide


# 📱 Project Setup Guide

## 🔧 Prerequisites
- Install **Android Studio**
- Install **Visual Studio Code**
- Install **Node.js (LTS version)**
- Install **Capacitor CLI** globally  



## ⚡ Setup Instructions
- Open the project in VS Code  
  code .

- Install all libraries  
  npm install

- Search the entire project for the old URL and replace it with the new URL  
  (Do this for both frontend and backend)

- Initialize Capacitor  
  npx cap init  
  (Enter App Name and App ID when prompted)

- Add Android platform  
  npx cap add android

- Copy web build files into native Android project  
  npx cap copy  
         
- Sync Capacitor dependencies  
  npx cap sync

- Open the project in Android Studio  
  npx cap open android

## 📲 Android Build
In Android Studio, connect a device or start an emulator and click **Run ▶** to build and launch the app.

## ✅ Notes
Whenever dependencies or assets are updated, run `npx cap sync` before building again. Always make sure the old URLs are replaced with the new ones before creating the build.
