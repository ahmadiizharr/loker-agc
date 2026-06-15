module.exports = {
  apps: [
    {
      name: 'loker-agc',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3170 -H 0.0.0.0',
      cwd: '/home/ubuntu/loker-agc',
      env: { NODE_ENV: 'production', PORT: '3170' },
      max_memory_restart: '500M',
    },
  ],
};
