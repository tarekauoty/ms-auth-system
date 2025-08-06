module.exports = {
  // devServer: {
  // historyApiFallback: true,
  // port: 8081,
  // host: '0.0.0.0',
  watchOptions: {
    aggregateTimeout: 1000, // delay before reloading
    poll: 5000, // enable polling since fsevents are not supported in docker
  },
  // },
};
