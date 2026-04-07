import { createServer } from "http";
import app from './app';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const httpServer = createServer(app);

httpServer.listen(PORT, () => {
	console.log(`API listening on http://localhost:${PORT}`);
});

