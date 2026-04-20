const ctx: Worker = self as unknown as Worker;

let eventSource: EventSource | null = null;

ctx.addEventListener('message', (event) => {
  const { type } = event.data;

  switch (type) {
    case 'CONNECT':
      if (eventSource) {
        eventSource.close();
      }
      
      eventSource = new EventSource('/api/sse');
      
      eventSource.addEventListener('exchange-update', (msg: MessageEvent) => {
        try {
          const data = JSON.parse(msg.data);
          ctx.postMessage({
            type: 'DATA',
            payload: data
          });
        } catch {
          ctx.postMessage({
            type: 'ERROR',
            payload: { message: 'Parse error' }
          });
        }
      });

      eventSource.addEventListener('error', () => {
        ctx.postMessage({
          type: 'STATUS',
          payload: { connected: false }
        });
      });

      eventSource.onopen = () => {
        ctx.postMessage({
          type: 'STATUS',
          payload: { connected: true }
        });
      };

      eventSource.onerror = () => {
        ctx.postMessage({
          type: 'STATUS',
          payload: { connected: false }
        });
        eventSource?.close();
        
        setTimeout(() => {
          ctx.postMessage({ type: 'RECONNECT' });
        }, 5000);
      };
      break;

    case 'DISCONNECT':
      eventSource?.close();
      eventSource = null;
      break;
  }
});

ctx.addEventListener('error', (error) => {
  ctx.postMessage({
    type: 'ERROR',
    payload: { message: error.message || 'Worker error' }
  });
});