# PRIMUBIS TV Browser

A clean-room Android TV WebView shell for an Android 9 / API 28 television. On launch it opens `https://pinoymovieshub.vip/` inside the app instead of launching an external browser.

## Included
- Landscape TV orientation and immersive full-screen mode.
- Android TV launcher entry (`LEANBACK_LAUNCHER`).
- Internet access through Android WebView.
- JavaScript, DOM storage and cookies enabled for normal website functionality.
- D-pad navigation moves between visible links, buttons, form controls and recognized custom interactive elements; arrow keys scroll when there is no selectable item in that direction.
- Newly added interactive elements are observed so dynamically loaded lists can participate in remote navigation.
- A high-contrast yellow focus outline is applied temporarily to the currently focused webpage element.
- OK/Enter activation is left to WebView's normal keyboard behavior so website controls and shortcuts continue to work.
- Back closes fullscreen video or a detectable website interface when possible, then navigates backward through website history before exiting the app.

## Important limitations
- This is a WebView wrapper, not a custom browser engine. Website layout, remote navigation, login, ads, video playback, subtitles and streaming behavior depend on the website and the Android System WebView installed on the TV.
- WebView cannot reliably identify custom controls wired only through JavaScript event listeners without an interactive HTML element, ARIA role, `tabindex`, or `onclick` attribute. A website's own keyboard handlers can also take precedence, and custom menus may not expose a detectable close state.
- Some websites are designed only for touchscreens or desktop/mobile browsers and may not be fully usable with a TV remote. If so, the site may need its own TV-friendly layout or permitted adjustments.
- This project does not scrape the website, extract media URLs, bypass DRM, or circumvent access controls. It simply loads the public website in an embedded browser.
- No APK is committed to the repository. A successful build does not replace testing D-pad behavior on the target TV and its installed Android System WebView.

## Build
1. Install Android Studio on a Windows, macOS or Linux computer.
2. Install JDK 17 and Android SDK Platform 35 when prompted.
3. Open this folder in Android Studio (the folder containing `settings.gradle`).
4. Allow Gradle sync to finish.
5. Choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
6. The debug APK should appear at `app/build/outputs/apk/debug/app-debug.apk`.

The project uses Android Gradle Plugin 8.6.1, which requires Gradle 8.7 and JDK 17. A Gradle wrapper is not bundled; Android Studio may prompt you to configure/download the compatible Gradle version.

## Build the APK using GitHub Actions (no Android Studio required)

1. Create a **private** repository on GitHub.
2. Upload the contents of this project folder to the repository (keep the `.github/workflows/build-apk.yml` file).
3. Open the repository's **Actions** tab.
4. Select **Build PRIMUBIS APK**, then choose **Run workflow**.
5. When the run finishes successfully, open it and download the `PRIMUBIS-debug-APK` artifact.
6. Extract the downloaded artifact ZIP to get `app-debug.apk`.

The workflow builds with JDK 17 and Gradle 8.7 on a GitHub-hosted runner, installs Android SDK Platform 35 / Build Tools 35.0.0, and uploads the debug APK as an artifact. This project has no Gradle Wrapper, so the workflow installs Gradle directly in the cloud.
