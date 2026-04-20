import { coingecko } from '@/app/utils';
import { MarketGetResponse } from '@coingecko/coingecko-typescript/resources/coins.mjs';
import { NextRequest } from 'next/server';

async function fetchExchanges(): Promise<MarketGetResponse> {
  try {
    const response = await coingecko.coins.markets.get({
      vs_currency: "idr",
      sparkline: true
    });
    return response;
  } catch (error) {
    console.error('Error fetching exchanges:', error);
    return [];
  }
}

async function getCoinMarkets<
  Payload extends Uint8Array<ArrayBuffer> = Uint8Array<ArrayBuffer>
>(input: {
  controller: ReadableStreamDefaultController<Payload>
  encoder: TextEncoder
  catchError?: boolean
}) {
  const { controller, encoder, catchError = false } = input;
  try {
    const exchanges = await fetchExchanges();
    const event = createSSEEvent('exchange-update', { exchanges, timestamp: Date.now() });
    controller.enqueue(encoder.encode(event) as Payload);
  } catch {
    if (catchError) {
      controller.enqueue(encoder.encode(createSSEEvent('error', { message: 'Failed to fetch exchanges' })) as Payload);      
    }
    // Continue on error, try again next interval
  }
}

function createSSEEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      let intervalId: NodeJS.Timeout | null = null;

      await getCoinMarkets({ controller, encoder });
      
      // Send updates every 30 seconds
      intervalId = setInterval(async () => {
        await getCoinMarkets({ controller, encoder, catchError: false });
      }, 30000);
      
      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        if (intervalId) {
          clearInterval(intervalId);
        }
        controller.close();
      });
    },
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}