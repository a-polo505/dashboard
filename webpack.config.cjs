const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: { main: './src/app.js', air: './src/air.js' },
  output: {
    filename: ({ chunk }) => chunk.name === 'main' ? 'bundle.js' : '[name].js',
    path: path.resolve(__dirname, 'dist'),
  },
  module: {
    rules: [

      {
        test: /\.css$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'postcss-loader',
        ],
      },

      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: 'babel-loader',
      },

      {
        test: /\.(png|jpg|jpeg|gif|svg|woff|woff2|eot|ttf|otf)$/,
        type: 'asset/resource',
      },
    ],
  },
  plugins: [

    new MiniCssExtractPlugin({
      filename: ({ chunk }) => chunk.name === 'main' ? 'styles.css' : '[name].css',
    }),

    new HtmlWebpackPlugin({
      template: 'index.html',
      chunks: ['main'],
      favicon: './src/images/favicon.png',
    }),
    new HtmlWebpackPlugin({
      template: 'air.html',
      filename: 'air.html',
      chunks: ['air'],
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: 'public', to: '.' },
      ],
    }),
  ],
};