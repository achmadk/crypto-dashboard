import Coingecko from '@coingecko/coingecko-typescript'

export const coingecko = new Coingecko({
  environment: "demo",
  demoAPIKey: process.env.COINGECKO_API_KEY
})
