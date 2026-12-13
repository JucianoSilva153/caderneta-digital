import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactMethod, UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { ContactController } from './contact.controller.js';
import { ContactService } from './contact.service.js';

const contactServiceMock = {
  createContact: vi.fn(),
};

describe('ContactController', () => {
  let controller: ContactController;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new ContactController(
      contactServiceMock as unknown as ContactService,
    );
  });

  it('creates a contact using the authenticated user as registrar', async () => {
    const dto = {
      parentId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
      date: '2026-12-13T16:30:00.000Z',
      method: ContactMethod.PHONE,
      result: 'Encarregado informado',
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
    const response = { id: 'contact-id', ...dto };
    contactServiceMock.createContact.mockResolvedValue(response);

    await expect(
      controller.createContact(
        'c0a80101-0000-4000-8000-000000000002',
        dto,
        request,
      ),
    ).resolves.toEqual(response);
    expect(contactServiceMock.createContact).toHaveBeenCalledWith(
      'c0a80101-0000-4000-8000-000000000002',
      dto,
      request.user.sub,
    );
  });

  it('restricts contact registration to admins and coordinators', () => {
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        ContactController.prototype.createContact,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR]);
  });
});
