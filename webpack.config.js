const { VueLoaderPlugin } = require('vue-loader')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')

module.exports = {
  entry: {
    'vue-rangedate-picker': './src/index.js',
    'vue-rangedate-picker.min': './src/index.js'
  },
  output: {
    clean: true,
    globalObject: 'globalThis',
    library: { name: 'VueRangedatePicker', type: 'umd', export: 'default' }
  },
  externals: {
    vue: { commonjs: 'vue', commonjs2: 'vue', amd: 'vue', root: 'Vue' }
  },
  module: {
    rules: [
      { test: /\.vue$/, loader: 'vue-loader' },
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader'] }
    ]
  },
  plugins: [
    new VueLoaderPlugin(),
    new MiniCssExtractPlugin({ filename: 'vue-rangedate-picker.css' })
  ]
}
