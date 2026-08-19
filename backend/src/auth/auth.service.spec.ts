import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const usersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };

  const jwtService = {
    signAsync: jest.fn(),
  };

  const config = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  describe('register', () => {
    it('rejects an email that is already taken', async () => {
      usersService.findByEmail.mockResolvedValue({ id: '1' });

      await expect(
        service.register({ email: 'a@b.c', password: '12345678' }),
      ).rejects.toThrow(ConflictException);
    });

    it('hashes the password and returns a token', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockResolvedValue({ id: '1', email: 'a@b.c' });
      jwtService.signAsync.mockResolvedValue('token');
      config.get.mockReturnValue('7d');

      const result = await service.register({
        email: 'a@b.c',
        password: '12345678',
      });

      expect(result).toEqual({ access_token: 'token' });
      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'a@b.c' }),
      );
      expect(usersService.create.mock.calls[0][0].password).not.toBe('12345678');
    });
  });

  describe('login', () => {
    it('rejects an unknown email', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'a@b.c', password: '12345678' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects a wrong password', async () => {
      usersService.findByEmail.mockResolvedValue({
        id: '1',
        password: await bcrypt.hash('12345678', 10),
      });

      await expect(
        service.login({ email: 'a@b.c', password: 'wrong-password' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
