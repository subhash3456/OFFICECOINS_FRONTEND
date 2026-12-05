# OfficeCoins – React Native + Expo starter

One app for Admin, Employee and Seller roles. Built with React Native, Expo, TypeScript and Expo Camera.

## Run
Requirements: Node.js LTS and npm. Install Expo Go on a physical Android or iOS phone.

```bash
npm install
npx expo start
```
Scan the Expo QR code with Expo Go. For an Android emulator press `a`; for iOS Simulator press `i` (macOS + Xcode required).

## Demo accounts
- Admin: `admin001` / `office123`
- Employee: `emp001` / `office123`
- Seller: `seller001` / `office123`

## Prototype limitations
This is a frontend prototype using in-memory demo data. Login is hardcoded, balances and allocation are not persisted, seller totals are sample figures, and QR redemption is simulated locally. Do not use it for real payments. Before production, connect Spring Boot + MySQL, enforce roles server-side, validate canteen QR identifiers, implement atomic/idempotent redemption, add secure token storage and tests.
