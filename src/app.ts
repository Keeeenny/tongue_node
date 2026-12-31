import express from 'express';
import router from './routes';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';

const app = express();
app.use(express.json());

app.use(router);
app.use(notFoundHandler);
app.use(errorHandler)

//listen to port
app.listen(3000, () => {
  console.log(`Server listening on port 3000`);
});
