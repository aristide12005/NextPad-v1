
// This file simulates a real backend database using LocalStorage.
// In a production environment, this logic would live on your PHP/Node server.

export interface MockOrder {
  id: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'FAILED';
  provider: 'WAVE' | 'ORANGE';
  userId: string; // simulating session
  createdAt: string;
}

const STORAGE_KEY = 'nextpad_mock_db_orders';
const DELAY_MS = 800; // Simulate network latency

const delay = () => new Promise(resolve => setTimeout(resolve, DELAY_MS));

export const MockBackend = {
  // Simulate creating an order in the database
  createOrder: async (amount: number, provider: 'WAVE' | 'ORANGE'): Promise<MockOrder> => {
    await delay();
    
    const newOrder: MockOrder = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      status: 'PENDING',
      provider,
      userId: 'user_session_1', // Mock user ID
      createdAt: new Date().toISOString()
    };

    const orders = MockBackend.getOrders();
    orders.push(newOrder);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    
    return newOrder;
  },

  // Simulate checking order status from database/provider
  getOrderStatus: async (orderId: string): Promise<MockOrder['status']> => {
    const orders = MockBackend.getOrders();
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return 'FAILED';
    
    // NOTE: We REMOVED the random "auto-pay" logic here.
    // The status will now only change if "processWebhook" is called.
    
    return order.status;
  },

  // NEW: Simulate receiving a webhook from the provider
  processWebhook: async (orderId: string, status: 'success' | 'failed'): Promise<boolean> => {
      const orders = MockBackend.getOrders();
      const orderIndex = orders.findIndex(o => o.id === orderId);

      if (orderIndex === -1) return false;

      if (status === 'success') {
          orders[orderIndex].status = 'PAID';
          localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
          return true;
      }
      
      return false;
  },

  getOrders: (): MockOrder[] => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
  }
};
