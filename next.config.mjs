/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // 서비스 7개 → 5개로 합치면서 예전 주소를 새 주소로 영구 이동 (네이버 색인 유지)
      { source: "/services/gas-cooktop", destination: "/services/cooktop", permanent: true },
      { source: "/services/gas-cooktop/:path*", destination: "/services/cooktop/:path*", permanent: true },
      { source: "/services/gas-hole-cutting", destination: "/services/cooktop-cutting", permanent: true },
      { source: "/services/gas-hole-cutting/:path*", destination: "/services/cooktop-cutting/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
