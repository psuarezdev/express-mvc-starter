import { Container } from 'inversify';

import { UtilsService } from '@/services/utils.service';

import '@/controllers/auth.controller';
import '@/controllers/home.controller';

const container = new Container();

container.bind('UtilsService').to(UtilsService).inSingletonScope();

export default container;
