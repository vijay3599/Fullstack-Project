# Store Ratings API

Environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: API port (default 4000)
- `JWT_SECRET`: Secret for signing JWTs

Scripts:
- `npm run dev` - start in watch mode
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:migrate` - run dev migrations
- `npm run build` - compile TypeScript
- `npm start` - run compiled server

High-level endpoints:
- `POST /api/auth/signup` - normal user registration
- `POST /api/auth/login` - login, returns JWT
- `POST /api/auth/change-password` - authenticated
- `GET /api/stores` - list/search stores with average and user's rating
- `POST /api/stores/:storeId/rating` - submit/update rating (1-5)
- `GET /api/admin/dashboard` - counts (admin)
- `POST /api/admin/users` - create user (admin)
- `GET /api/admin/users` - list users with filters/sorting (admin)
- `GET /api/admin/users/:userId` - user details; owner shows store rating (admin)
- `POST /api/admin/stores` - create store (admin)
- `GET /api/admin/stores` - list stores with rating aggregates (admin)
- `GET /api/owner/dashboard` - owner’s raters list and average

