import ModuleAlias from 'module-alias';
import path from 'node:path';
import { static as staticServe, json, urlencoded } from 'express';
import favicon from 'serve-favicon';
import session from 'express-session';
import flash from 'connect-flash';
import helmet from 'helmet';
import { InversifyExpressServer } from 'inversify-express-utils';
import expressListEndpoints from 'express-list-endpoints';
import { DateTime } from 'luxon';

ModuleAlias.addAlias('@', __dirname);

import logger from './lib/logger';
import container from './di/container';
import { authenticate } from './middlewares/auth';
import { flashMessages } from './middlewares/flash-messages';
import { NODE_ENV, PORT, COOKIE_SECRET } from './lib/config';

if(!COOKIE_SECRET) {
  throw new Error('COOKIE_SECRET is not defined in the environment variables.');
}

const port = PORT || 3000;
const server = new InversifyExpressServer(container, null, { rootPath: '/' });

server.setConfig(async (app) => {
  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', 'src/views');

  app.use(logger);
  app.use(staticServe('public'));
  app.use(favicon('public/favicon.ico'));
  app.use(session({
    secret: COOKIE_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: NODE_ENV === 'production',
      maxAge: DateTime.now().plus({ days: 7 }).toMillis()
    }
  }));

  app.use(flash());
  app.use(json());
  app.use(urlencoded({ extended: true }));
  app.use(helmet({ 
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        scriptSrcAttr: ["'unsafe-inline'"]
      }
    } 
  }));
  app.use(authenticate());
  app.use(flashMessages());
});

const app = server.build();
const routes = expressListEndpoints(app);

app.listen(port, () => {
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`Server is running on port http://localhost:${port}`);
  console.log(`Available routes:`);
  routes.slice(1).forEach(route => {
    console.log(`${route.methods.join(', ')} ${route.path || '/'}`);
  });
});