import { Request, Response } from 'express';
import { controller, httpGet, request, response } from 'inversify-express-utils';

@controller('/')
export class HomeController {
  @httpGet('/')
  public index(@request() req: Request, @response() res: Response) {
    return res.render('home', { user: req.session?.user });
  }
}