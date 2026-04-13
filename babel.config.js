module.exports = {
  // NativeWind ships a Babel *preset* that injects its own plugins, so keep it in
  // the presets list (not the plugins list) to avoid Babel complaining that
  // ".plugins is not a valid Plugin property".
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        allowUndefined: true,
      },
    ],
    // keep this last
    'react-native-reanimated/plugin',
  ],
};
