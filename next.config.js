/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  // MCP ルートは実行時に posts/ と tools/ の Markdown を読むので、関数バンドルに確実に含める
  outputFileTracingIncludes: {
    '/api/mcp': ['./posts/*.md', './tools/*.md'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'github.com',
        pathname: '/*.png',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
}

module.exports = nextConfig
