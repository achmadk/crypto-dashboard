# Project: CoinGecko SSE Dashboard

## Overview
Next.js App Router application with SSE (Server-Sent Events) API for real-time cryptocurrency exchange monitoring from CoinGecko API. Frontend dashboard visualizes data using react-konva (canvas-based graphics).

## Technology Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Visualization**: React-Konva (Canvas 2D)
- **API**: REST from CoinGecko + SSE for streaming

## Key Research Findings

### CoinGecko API
- **Base URL**: https://api.coingecko.com/api/v3
- **Key Endpoints**:
  - `/exchanges` - List all exchanges with trading volume
  - `/exchanges/{id}` - Single exchange details
  - `/exchanges/{id}/tickers` - Exchange tickers (paginated)
  - `/coins/markets` - Market data with prices
  - `/simple/price` - Current prices
- **Rate Limits**: 30 calls/min (Demo/free), higher on paid plans
- **No built-in SSE** - Must poll and stream via own SSE endpoint
- **WebSocket**: Available on paid plans only

### Architecture Decision
Since CoinGecko doesn't provide native SSE, we'll create a Next.js API route that:
1. Polls CoinGecko API at intervals
2. Streams updates to connected clients via SSE
3. Handles multiple client connections

## Goals
1. Real-time cryptocurrency exchange data streaming via SSE
2. Interactive canvas-based dashboard using react-konva
3. Auto-reconnection and error handling