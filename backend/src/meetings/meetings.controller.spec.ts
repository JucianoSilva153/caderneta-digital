import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { MeetingsController } from './meetings.controller.js';
import { MeetingsService } from './meetings.service.js';

const meetingsServiceMock = {
  createMeeting: vi.fn(),
};

describe('MeetingsController', () => {
  let controller: MeetingsController;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new MeetingsController(
      meetingsServiceMock as unknown as MeetingsService,
    );
  });

  it('passes the student, meeting details, and authenticated registrar to the service', async () => {
    const studentId = 'c0a80101-0000-4000-8000-000000000002';
    const dto = {
      parentId: 'c0a80101-0000-4000-8000-000000000003',
      date: '2026-12-20T14:00:00.000Z',
      summary: 'Acompanhar a evolução do aluno.',
    };
    const request = {
      user: {
        sub: 'c0a80101-0000-4000-8000-000000000001',
        id: 'c0a80101-0000-4000-8000-000000000001',
        email: 'coordinator@example.com',
        userType: UserType.COORDINATOR,
        exp: 1,
      },
    };
    const response = { id: 'meeting-id' };
    meetingsServiceMock.createMeeting.mockResolvedValue(response);

    await expect(
      controller.createMeeting(studentId, dto, request),
    ).resolves.toBe(response);
    expect(meetingsServiceMock.createMeeting).toHaveBeenCalledWith(
      studentId,
      dto,
      request.user.sub,
    );
  });

  it('restricts meeting registration to admins and coordinators', () => {
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        MeetingsController.prototype.createMeeting,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR]);
  });
});
