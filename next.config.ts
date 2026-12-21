import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Modelo de cache explícito do Next 16: nada é guardado em cache no
  // servidor sem `'use cache'`. Os dados do menu são públicos e ficam em
  // cache com o perfil `menu` (ver src/features/meals/server/queries.ts).
  cacheComponents: true,
  // Pré-carrega uma "App Shell" reutilizável por rota (recomendado com
  // Cache Components; passa a ser o comportamento por omissão no Next 17).
  partialPrefetching: true,

  cacheLife: {
    // Dados do menu: podem mudar directamente na API, por isso ficam no
    // máximo 30 s desactualizados (stale-while-revalidate).
    menu: {
      stale: 30,
      revalidate: 30,
      expire: 60 * 60,
    },
  },

  // Permite enviar imagens de pratos (até 5MB) pelas Server Actions do admin
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb',
    },
  },

   images: {

    remotePatterns: [

      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },

    ],

  },
  devIndicators: false,
  allowedDevOrigins: ['192.168.1.115',
     '192.168.1.157', 
     '192.168.1.89',
     '192.168.1.90',
     '10.97.167.125', 
     '10.35.50.125',
     '10.90.203.125',
     'localhost'
    ],
  // O menu passou para "/" (é para onde aponta o QR code das mesas)
  async redirects() {
    return [
      {
        source: '/meals',
        destination: '/',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/meal/api/v1',
        destination: 'https://192.168.1.89/meal/api/v1/',
      },
      
    ]
  },
}

export default nextConfig