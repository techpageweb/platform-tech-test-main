import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from './app.js';

const dir = path.dirname(fileURLToPath(import.meta.url));

config({ path: path.join(dir, '../../.env') });
const { BACKEND_PORT } = process.env;

// eslint-disable-next-line no-console
app.listen(BACKEND_PORT, () => console.log(`Server running on port ${BACKEND_PORT}`));
