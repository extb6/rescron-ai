#!/usr/bin/env bash
# Builds the VornexChain Android APK without Gradle, using the Android SDK
# command-line tools directly (aapt2 -> javac -> d8 -> zipalign -> apksigner).
#
# Requirements:
#   - JDK 17+ (java, javac, keytool on PATH)
#   - Android SDK with platforms;android-34 and build-tools;34.0.0
#     (set ANDROID_HOME, defaults to /opt/android-sdk)
#
# Output:
#   android/build/vornexchain-android.apk
#   public/downloads/vornexchain-android.apk  (served by the website)
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_HOME:-/opt/android-sdk}"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
MANIFEST="app/src/main/AndroidManifest.xml"
SRC_DIR="app/src/main/java"
RES_DIR="app/src/main/res"
OUT="build"

VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0.0}"

KEYSTORE="keystore/vornexchain-release.jks"
KEY_ALIAS="vornexchain"
KEY_PASS="${KEY_PASS:-vornexchain2026}"

for tool in "$BT/aapt2" "$BT/d8" "$BT/zipalign" "$BT/apksigner"; do
  [ -x "$tool" ] || { echo "Missing Android build tool: $tool" >&2; exit 1; }
done
[ -f "$PLATFORM" ] || { echo "Missing Android platform jar: $PLATFORM" >&2; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$OUT/res"

echo "==> Compiling resources"
"$BT/aapt2" compile --dir "$RES_DIR" -o "$OUT/res/resources.zip"

echo "==> Linking resources + manifest"
"$BT/aapt2" link \
  -o "$OUT/base.apk" \
  -I "$PLATFORM" \
  --manifest "$MANIFEST" \
  -R "$OUT/res/resources.zip" \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay

echo "==> Compiling Java sources"
javac -source 8 -target 8 -encoding UTF-8 \
  -bootclasspath "$PLATFORM" -classpath "$PLATFORM:$BT/core-lambda-stubs.jar" \
  -d "$OUT/classes" \
  $(find "$OUT/gen" "$SRC_DIR" -name '*.java')

echo "==> Dexing"
"$BT/d8" --release --lib "$PLATFORM" --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

echo "==> Packaging APK"
cp "$OUT/base.apk" "$OUT/unsigned.apk"
(cd "$OUT/dex" && zip -q -j "../unsigned.apk" classes.dex)

echo "==> Aligning"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  echo "==> Generating release keystore"
  mkdir -p "$(dirname "$KEYSTORE")"
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KEY_PASS" -keypass "$KEY_PASS" \
    -dname "CN=VornexChain, OU=Mobile, O=VornexChain, L=London, C=GB" >/dev/null
fi

echo "==> Signing"
"$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --out "$OUT/vornexchain-android.apk" \
  "$OUT/aligned.apk"

echo "==> Verifying signature"
"$BT/apksigner" verify --verbose "$OUT/vornexchain-android.apk"

mkdir -p ../public/downloads
cp "$OUT/vornexchain-android.apk" ../public/downloads/vornexchain-android.apk
ls -lh ../public/downloads/vornexchain-android.apk
echo "Done."
