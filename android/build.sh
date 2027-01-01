#!/bin/sh
# Builds TaraManeho.apk on Ubuntu. Needed once: apt install aapt apksigner dalvik-exchange android-sdk-platform-23 zipalign default-jdk
# Usage: KEYSTORE=/path/key.jks KEYPASS=secret VERSION_CODE=1 VERSION_NAME=2.1 sh android/build.sh
# You only need a new APK if this android folder changes. Episodes update through GitHub.
set -e
cd "$(dirname "$0")/.."; B=android/build; J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf $B; mkdir -p $B/classes $B/assets/www
cp -r index.html manifest.webmanifest css js data fonts icons $B/assets/www/
javac --release 8 -Xlint:-options -cp "$J" -d $B/classes $(find android/src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/classes
aapt package -f -M android/AndroidManifest.xml -S android/res -A $B/assets -I "$J" -F $B/raw.apk \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" -0 woff2 -0 arsc
(cd $B && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 $B/raw.apk $B/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass "env:KEYPASS" --out $B/TaraManeho.apk $B/aligned.apk
apksigner verify --verbose $B/TaraManeho.apk | head -5
