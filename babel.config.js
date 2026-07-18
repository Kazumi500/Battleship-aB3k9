module.exports = function (api) {
  const isTest = api.env('test');
  const presets = [
    [
      '@babel/preset-env',
      {
        targets: isTest ? { node: 'current' } : '> 0.25%, not dead',
        modules: isTest ? 'auto' : 'commonjs',
      },
    ],
  ];

  return { presets };
};
