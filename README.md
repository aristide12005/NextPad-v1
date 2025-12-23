
# NextPad Africa - Frontend & Backend Setup

## Mock Backend Mode (Default)
This application currently runs in **Mock Mode** by default. This is perfect for testing the UI, the payment flow (using simulated Wave/Orange Money steps), and the dashboard logic without needing a running server.

All data is persisted in your browser's `localStorage`.

### How it works
- **Orders**: Stored in `localStorage` under `nextpad_mock_db_orders`.
- **Payments**: The `services/mockBackend.ts` file intercepts requests and saves them locally.
- **Verification**: The system polls the mock backend, which randomly succeeds to simulate a successful payment.

## Deployment (Real Backend)
To switch to a real PHP backend:

1. Create a MySQL database and import the schema (you can find standard order tables for `id`, `amount`, `status`).
2. Create PHP scripts (`initiate.php`, `status.php`) that interface with the UnitechPay API.
3. Update `services/paymentService.ts`:
   ```typescript
   const USE_MOCK = false;
   const API_BASE_URL = 'https://your-domain.com/api';
   ```
4. Deploy the frontend to Vercel/Netlify and the backend to a PHP/Apache server.
