import { Request, Response } from 'express';
import { inject } from 'inversify';
import { compare } from 'bcrypt';
import {
  interfaces,
  controller,
  httpGet,
  request,
  response,
  httpPost
} from 'inversify-express-utils';

import prisma from '@/lib/prisma';
import { UtilsService } from '@/services/utils.service';
import { LoginRequest } from '@/requests/auth/login.request';
import { RegisterRequest } from '@/requests/auth/register.request';

@controller('/auth')
export class AuthController implements interfaces.Controller {
  constructor(
    @inject('UtilsService') private utilsService: UtilsService
  ) { }

  @httpGet('/login')
  public async login(@request() req: Request, @response() res: Response) {
    return req?.session?.user ? res.redirect('/') : res.render('auth/login');
  }

  @httpPost('/login')
  public async postLogin(@request() req: Request, @response() res: Response) {
    const loginRequest = await this.utilsService.mapToDto(req.body, LoginRequest);

    if (Object.keys(loginRequest.errors).length > 0) {
      req.flash('error', Object.values(loginRequest.errors).flat());
      return res.render('auth/login', {
        ...loginRequest.data,
        messages: req.flash()
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        username: loginRequest.data?.username
      }
    });

    if (!user) {
      req.flash('error', 'Invalid username or password');
      return res.render('auth/login', { messages: req.flash() });
    }

    const passwordMatch = await compare(loginRequest.data?.password ?? '', user.password);
    if (!passwordMatch) {
      req.flash('error', 'Invalid username or password');
      return res.render('auth/login', {
        ...loginRequest.data,
        messages: req.flash()
      });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;

    if (req.session) {
      req.session.user = userWithoutPassword;
    }

    return res.redirect('/');
  }

  @httpGet('/register')
  public async register(@request() req: Request, @response() res: Response) {
    return req?.session?.user
      ? res.redirect('/')
      : res.render('auth/register', { messages: req.flash() });
  }

  @httpPost('/register')
  public async postRegister(@request() req: Request, @response() res: Response) {
    const registerRequest = await this.utilsService.mapToDto(req.body, RegisterRequest);

    if (Object.keys(registerRequest.errors).length > 0) {
      req.flash('error', Object.values(registerRequest.errors).flat());
      return res.render('auth/register', {
        ...registerRequest.data,
        messages: req.flash()
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        username: registerRequest.data?.username
      },
      omit: { password: true }
    });

    if (!registerRequest.data || existingUser) {
      req.flash('error', 'Username already exists');
      return res.render('auth/register', {
        ...registerRequest.data,
        messages: req.flash()
      });
    }

    const newUser = await prisma.user.create({
      data: registerRequest.data,
      omit: { password: true }
    });

    if (req.session) {
      req.session.user = newUser;
    }

    return res.redirect('/');
  }

  @httpGet('/logout')
  public async logout(@request() req: Request, @response() res: Response) {
    if (!req?.session?.user) {
      return res.redirect('/auth/login');
    }

    await new Promise(resolve => {
      req.session?.destroy(() => resolve(true));
    });
    
    return res.redirect('/auth/login');
  }
}
