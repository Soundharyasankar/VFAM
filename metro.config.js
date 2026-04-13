const path = require('path');
const { getDefaultConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = getDefaultConfig(__dirname);

// NativeWind v4 already wires up the correct transformer/resolver via withNativeWind,
// so we just pass the base config and the path to our global CSS file.
// Using absolute, normalized paths keeps Metro from attempting to Babel-parse the raw
// CSS (which results in the decorators syntax error on Windows path separators).
const globalCssPath = path.join(__dirname, 'global.css');
const tailwindConfigPath = path.join(__dirname, 'tailwind.config.js');

module.exports = withNativeWind(config, {
  input: globalCssPath,
  configPath: tailwindConfigPath,
});
