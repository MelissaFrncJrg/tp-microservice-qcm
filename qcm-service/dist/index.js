import 'dotenv/config';
import express from 'express';
import qcmsRouter from './routes/qcms.js';
const app = express();
app.set("query parser", "extended");
app.use(express.json());
app.use('/qcms', qcmsRouter);
const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
