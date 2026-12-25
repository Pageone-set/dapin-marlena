/**
 * Config plugin: build release memakai keystore dari environment variable
 * (diisi GitHub Actions dari Secrets). Tanpa variabel itu, release ditandatangani
 * dengan debug keystore bawaan template Expo — cukup untuk uji coba, BUKAN untuk Play Store.
 *
 *   DAPIN_UPLOAD_STORE_FILE      path absolut ke file .jks/.keystore
 *   DAPIN_UPLOAD_STORE_PASSWORD
 *   DAPIN_UPLOAD_KEY_ALIAS
 *   DAPIN_UPLOAD_KEY_PASSWORD
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = 'DAPIN_UPLOAD_STORE_FILE';

const releaseBlock = `
        release {
            if (System.getenv('${MARK}')) {
                storeFile file(System.getenv('${MARK}'))
                storePassword System.getenv('DAPIN_UPLOAD_STORE_PASSWORD')
                keyAlias System.getenv('DAPIN_UPLOAD_KEY_ALIAS')
                keyPassword System.getenv('DAPIN_UPLOAD_KEY_PASSWORD')
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withReleaseSigning: hanya mendukung android/app/build.gradle (Groovy).');
    }
    let g = cfg.modResults.contents;
    if (g.includes(MARK)) return cfg;

    if (!/signingConfigs\s*\{/.test(g)) throw new Error('withReleaseSigning: blok signingConfigs tidak ditemukan.');
    g = g.replace(/signingConfigs\s*\{/, (m) => m + releaseBlock);

    // Di dalam buildTypes.release, ganti signingConfig debug → release bila env tersedia.
    const re = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/;
    if (!re.test(g)) throw new Error('withReleaseSigning: signingConfig release tidak ditemukan.');
    g = g.replace(re, `$1signingConfig System.getenv('${MARK}') ? signingConfigs.release : signingConfigs.debug`);

    cfg.modResults.contents = g;
    return cfg;
  });
};
