# Renty Mobile — Appium E2E Test Suite

End-to-end Appium mobile test suite (Node.js + WebDriverIO) with automated Excel (`.xlsx`) analysis reporting for **Android (`UiAutomator2`)** and **iOS (`XCUITest`)**.

## Setup

```bash
cd appium-tests
npm install
```

Make sure Appium 2.x is running locally (`appium --port 4723`) with the `uiautomator2` (Android) or `xcuitest` (iOS) driver installed, and an Android emulator / iOS simulator or real device connected.

## Run Tests

### Android (default)
```bash
ANDROID_DEVICE_NAME="Pixel_8_API_34" \
ANDROID_APP_PACKAGE="com.renty.app" \
ANDROID_APP_ACTIVITY=".MainActivity" \
APK_PATH="/path/to/renty.apk" \
npm run test:android
```

### iOS
```bash
IOS_DEVICE_NAME="iPhone 16" \
IOS_VERSION="18.0" \
IOS_BUNDLE_ID="com.renty.app" \
npm run test:ios
```

## Output

- **Excel Analysis Report**: `appium-tests/reports/renty-mobile-e2e-report.xlsx` (`Summary` + `Test Results` sheets).
- **Failure Screenshots**: `appium-tests/screenshots/` (saved automatically if any test case fails).
