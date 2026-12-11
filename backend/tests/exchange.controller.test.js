import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/Connection.js', () => ({ Connection: { find: vi.fn() } }));
vi.mock('../src/models/Exchange.js', () => ({
  Exchange: { find: vi.fn(), findOne: vi.fn(), findOneAndUpdate: vi.fn() }
}));

import { getExchange, listExchanges } from '../src/controllers/exchange.controller.js';
import { Connection } from '../src/models/Connection.js';
import { Exchange } from '../src/models/Exchange.js';

const userId = '507f1f77bcf86cd799439011';
const peerId = '507f1f77bcf86cd799439012';
const exchangeId = '507f1f77bcf86cd799439013';
const connectionId = '507f1f77bcf86cd799439014';

const makeExchangeQuery = (result) => ({
  populate: vi.fn().mockReturnThis(),
  sort: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(result)
});

describe('exchange workspace access', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('backfills accepted connections and lists only the current participant’s workspaces', async () => {
    const acceptedConnection = {
      _id: connectionId,
      requester: userId,
      recipient: peerId,
      offeredSkill: 'React',
      requestedSkill: 'Python'
    };
    const exchange = {
      _id: exchangeId,
      connection: connectionId,
      requester: { _id: userId, name: 'Student One' },
      recipient: { _id: peerId, name: 'Student Two' },
      offeredSkill: 'React',
      requestedSkill: 'Python',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      archivedAt: null
    };
    Connection.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([acceptedConnection]) });
    Exchange.findOneAndUpdate.mockResolvedValue(exchange);
    Exchange.find.mockReturnValue(makeExchangeQuery([exchange]));
    const response = { json: vi.fn() };

    await listExchanges({ user: { _id: userId } }, response, vi.fn());

    expect(Connection.find).toHaveBeenCalledWith({
      $or: [{ requester: userId }, { recipient: userId }],
      status: 'accepted'
    });
    expect(Exchange.find).toHaveBeenCalledWith({
      $or: [{ requester: userId }, { recipient: userId }]
    });
    expect(response.json.mock.calls[0][0].data.exchanges[0]).toMatchObject({
      id: exchangeId,
      status: 'active',
      requester: { id: userId, name: 'Student One' },
      recipient: { id: peerId, name: 'Student Two' },
      skills: { offeredByRequester: 'React', requestedByRequester: 'Python' }
    });
  });

  it('scopes detail lookup to the two workspace participants', async () => {
    const query = makeExchangeQuery(null);
    Exchange.findOne.mockReturnValue(query);
    const next = vi.fn();

    await getExchange(
      { params: { id: exchangeId }, user: { _id: userId } },
      { json: vi.fn() },
      next
    );

    expect(Exchange.findOne).toHaveBeenCalledWith({
      _id: exchangeId,
      $or: [{ requester: userId }, { recipient: userId }]
    });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });
});
