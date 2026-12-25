# Pure Harvest portfolio demo

This app is configured to demonstrate an end-to-end storefront locally. Demo payments never contact a bank or charge money. Real Razorpay checkout is a separate option and appears only when Razorpay credentials are configured.

## Run locally

1. Start MongoDB locally, using the URI in `server/.env` (by default `mongodb://localhost:27017/organic-mart`).
2. Set `OWNER_PHONE`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in `server/.env`. The owner must verify `OWNER_PHONE` by OTP and enter the password before Admin access is granted. Keep these settings out of GitHub.
3. From the project directory, run `npm start`.
4. Open `http://localhost:3001`.

The root `start` script runs the Vite frontend and Express API together. The backend API is at `http://localhost:5001`.

If the database has no catalog products, `cd server && npm run seed` loads the sample catalog. **Seeding deletes all existing products, orders, and users in the configured database first.** Do not run it against data you need to keep.

## Interview walkthrough

1. Browse the catalog, open a product, add it to the cart, and continue to checkout.
2. Sign in with a phone number. In local demo mode the one-time code is shown in a demo alert; enter it before it expires.
3. Enter delivery details and choose **Online payment (demo)**. The payment dialog clearly states no money is charged. Choose a successful result to place a paid demo order, or a failed result to exercise payment failure handling. Cash on delivery remains available too.
4. Use the order confirmation link to open tracking. The tracking page refreshes the order status automatically.
5. Open `/admin`, verify the registered owner phone by OTP, then enter the owner password. Switch to the orders view and advance the demo order through Processing, Shipped, and Delivered. Other verified phone numbers are stored as customers and cannot access Admin.
6. Open the floating **Product Assistant** and ask about a specific catalog item, for example “What are the benefits and price of chia seeds?” Show the product card, open its product page, or add it directly to the cart. Ask “What is the price?” to demonstrate that it asks which product instead of guessing.

The API recalculates item prices and shipping from the database. Demo orders are stored with a `Demo` payment method, so they remain distinguishable from COD and real Razorpay orders.

The Product Assistant retrieves product names, prices, package sizes, categories, descriptions, tags, benefits, ratings, and recent review text from the live MongoDB catalog. With `GEMINI_API_KEY` configured, Gemini writes a conversational answer grounded in the current catalog and can handle varied questions about newly added products. Without a key, the local catalog lookup remains available, but its replies are more structured and less conversational. It asks for clarification or reports when a detail is not listed rather than inventing catalog information. Benefit claims are presented as store listing information, not medical advice.

To enable Gemini, add your Gemini API key to `GEMINI_API_KEY` in `server/.env` and restart the backend. The default model is `gemini-3.8-flash`; set `GEMINI_MODEL` there if using a different model enabled for your Google AI Studio key. The key stays on the server and is never sent to the browser.

## Payment configuration

Local development enables simulated checkout automatically. `DEMO_MODE=true` can explicitly enable it, but **never enable demo mode on a public or production deployment**. In production, demo checkout is off unless deliberately enabled.

To exercise Razorpay's own test checkout instead, configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env` with Razorpay test-mode keys, then restart the backend. Keep the secret server-side. Live payments require live keys and a production-ready deployment, webhook handling, and operational/security work; this demo does not represent a live store.

OTP delivery and customer authentication remain demo-level implementations and must be replaced before public production use. Configure the owner password and session secret as deployment environment variables; never enable demo payments in production.
