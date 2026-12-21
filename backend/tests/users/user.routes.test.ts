import { beforeEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

const ids = vi.hoisted(() => ({
  administrator: '00000000-0000-4000-8000-000000000001',
  developer: '00000000-0000-4000-8000-000000000002',
  forcedAdministrator: '00000000-0000-4000-8000-000000000003',
}));

const {
  changePasswordMock,
  createUserByAdministratorMock,
  deleteUserMock,
  findUserByIdMock,
  getProfileMock,
  getTodayUsageMock,
  getUserByIdMock,
  listUsersMock,
  setUserStatusMock,
  updateProfileMock,
} = vi.hoisted(() => ({
  changePasswordMock: vi.fn(),
  createUserByAdministratorMock: vi.fn(),
  deleteUserMock: vi.fn(),
  findUserByIdMock: vi.fn(),
  getProfileMock: vi.fn(),
  getTodayUsageMock: vi.fn(),
  getUserByIdMock: vi.fn(),
  listUsersMock: vi.fn(),
  setUserStatusMock: vi.fn(),
  updateProfileMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserById: findUserByIdMock,
}));

vi.mock('../../src/modules/users/user.service.js', () => ({
  changePassword: changePasswordMock,
  createUserByAdministrator: createUserByAdministratorMock,
  deleteUser: deleteUserMock,
  getProfile: getProfileMock,
  getTodayUsage: getTodayUsageMock,
  getUserById: getUserByIdMock,
  listUsers: listUsersMock,
  setUserStatus: setUserStatusMock,
  updateProfile: updateProfileMock,
}));

import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { generateAccessToken } from '../../src/modules/auth/auth.token.js';
import userRouter from '../../src/modules/users/user.routes.js';

const app = express();
app.use(express.json());
app.use('/users', userRouter);
app.use(exceptionHandler);

const administratorToken = generateAccessToken(ids.administrator, 'ADMINISTRATOR');
const developerToken = generateAccessToken(ids.developer, 'DEVELOPER');
const forcedAdministratorToken = generateAccessToken(ids.forcedAdministrator, 'ADMINISTRATOR');

describe('POST /users', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findUserByIdMock.mockImplementation(async (id: string) => ({
      id,
      role: id === ids.developer ? 'DEVELOPER' : 'ADMINISTRATOR',
      status: 'ACTIVE',
      mustChangePassword: id === ids.forcedAdministrator,
      authTokenVersion: 0,
    }));
    createUserByAdministratorMock.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000004',
      name: 'New User',
      email: 'new-user@example.com',
      role: 'DEVELOPER',
      status: 'ACTIVE',
      mustChangePassword: true,
    });
  });

  describe('GET /users', () => {
    beforeEach(() => {
      vi.clearAllMocks();
      findUserByIdMock.mockImplementation(async (id: string) => ({
        id,
        role: 'ADMINISTRATOR',
        status: 'ACTIVE',
        mustChangePassword: false,
        authTokenVersion: 0,
      }));
      listUsersMock.mockResolvedValue({
        users: [],
        total: 0,
        page: 1,
        limit: 20,
        stats: {
          totalUsers: 0,
          activeUsers: 0,
          disabledUsers: 0,
          totalReviews: 0,
        },
      });
    });

    it('passes validated search and pagination filters to the service', async () => {
      const response = await request(app)
        .get('/users?page=2&limit=25&role=DEVELOPER&status=ACTIVE&search=example')
        .set('Authorization', `Bearer ${administratorToken}`);

      expect(response.status).toBe(200);
      expect(listUsersMock).toHaveBeenCalledWith({
        page: 2,
        limit: 25,
        role: 'DEVELOPER',
        status: 'ACTIVE',
        search: 'example',
      });
    });
  });

  it('allows an administrator to invite a user with a selected role', async () => {
    const body = {
      name: 'New User',
      email: 'new-user@example.com',
      temporaryPassword: 'TemporaryPassword123',
      role: 'DEVELOPER',
    };

    const response = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${administratorToken}`)
      .send(body);

    expect(response.status).toBe(201);
    expect(response.body.data.role).toBe('DEVELOPER');
    expect(createUserByAdministratorMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: ids.administrator, role: 'ADMINISTRATOR' }),
      body,
      expect.any(String),
    );
  });

  it('rejects non-administrator callers', async () => {
    const response = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${developerToken}`)
      .send({
        name: 'New User',
        email: 'new-user@example.com',
        temporaryPassword: 'TemporaryPassword123',
        role: 'DEVELOPER',
      });

    expect(response.status).toBe(403);
    expect(createUserByAdministratorMock).not.toHaveBeenCalled();
  });

  it('rejects administrators who still need to change their temporary password', async () => {
    const response = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${forcedAdministratorToken}`)
      .send({
        name: 'New User',
        email: 'new-user@example.com',
        temporaryPassword: 'TemporaryPassword123',
        role: 'DEVELOPER',
      });

    expect(response.status).toBe(403);
    expect(createUserByAdministratorMock).not.toHaveBeenCalled();
  });

  it('requires authentication', async () => {
    const response = await request(app).post('/users').send({});

    expect(response.status).toBe(401);
    expect(createUserByAdministratorMock).not.toHaveBeenCalled();
  });

  it('rejects invalid roles and weak temporary passwords', async () => {
    const response = await request(app)
      .post('/users')
      .set('Authorization', `Bearer ${administratorToken}`)
      .send({
        name: 'New User',
        email: 'new-user@example.com',
        temporaryPassword: 'short',
        role: 'SUPERADMIN',
      });

    expect(response.status).toBe(400);
    expect(createUserByAdministratorMock).not.toHaveBeenCalled();
  });

  it('allows a user to change their temporary password', async () => {
    const response = await request(app)
      .patch('/users/me/password')
      .set('Authorization', `Bearer ${forcedAdministratorToken}`)
      .send({
        currentPassword: 'TemporaryPassword123',
        newPassword: 'PermanentPassword123',
      });

    expect(response.status).toBe(200);
    expect(changePasswordMock).toHaveBeenCalledOnce();
  });
});

describe('GET /users/me/usage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findUserByIdMock.mockImplementation(async (id: string) => ({
      id,
      role: 'DEVELOPER',
      status: 'ACTIVE',
      mustChangePassword: false,
      authTokenVersion: 0,
    }));
    getTodayUsageMock.mockResolvedValue({
      date: '2026-12-21',
      used: 3,
      limit: 20,
      unlimited: false,
      inputTokens: 1500,
      outputTokens: 420,
    });
  });

  it('returns the authenticated user daily usage', async () => {
    const response = await request(app)
      .get('/users/me/usage')
      .set('Authorization', `Bearer ${developerToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Usage retrieved successfully',
      data: {
        date: '2026-12-21',
        used: 3,
        limit: 20,
        unlimited: false,
        inputTokens: 1500,
        outputTokens: 420,
      },
    });
    expect(getTodayUsageMock).toHaveBeenCalledWith(ids.developer);
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/users/me/usage');

    expect(response.status).toBe(401);
    expect(getTodayUsageMock).not.toHaveBeenCalled();
  });
});
