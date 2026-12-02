# Grove guest web app

Table URLs use the query parameter table with a two-digit value from 01 to 04. Each entry starts at the full-screen appetizer offer. Yes, please opens signup and verification. Maybe later opens the AI menu with the catalog and a question box. The Classic menu remains available. There is no restaurant dashboard in the guest navigation.

The preview uses sample signup details and verification code 246810. The reward lasts 14 days. The menu answers from the local catalog and uses explicit gluten fields. Guests can review their visit from the menu or their demo order. A configured Google review URL appears regardless of rating. Without it, the app offers a Google Maps search.

The browser shows a reward reminder starting on day seven while an unused reward remains valid. It can show a birthday notice in the seven days leading up to a recorded birthday. These notices appear on a return visit in the same browser. Live SMS, production phone verification, shared order data and an owner-managed Google review URL require backend and restaurant configuration.

## Order and payment experience

Select dine-in, order ahead, takeout or delivery before checkout. Advance orders require a future arrival time. Pickup and delivery can optionally be scheduled, and delivery requires a sample address. The public demo stores orders in the browser. The server-backed dine-in route continues validating menu prices in PostgreSQL. Other fulfillment methods and all payment choices are simulations until dispatch, scheduling and payment services are connected. UPI shows a sample non-payment QR, card uses a fixed sample card, and cash supports a demo waiter request at the table or payment upon pickup, arrival or delivery.
