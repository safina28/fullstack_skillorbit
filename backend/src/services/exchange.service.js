import { Exchange } from '../models/Exchange.js';

export const ensureExchangeForConnection = async (
  connection,
  { activate = false, archive = false } = {}
) => {
  const update = {
    $setOnInsert: {
      connection: connection._id,
      requester: connection.requester,
      recipient: connection.recipient,
      offeredSkill: connection.offeredSkill ?? '',
      requestedSkill: connection.requestedSkill ?? ''
    }
  };

  if (activate) update.$set = { status: 'active', archivedAt: null };
  if (archive) update.$set = { status: 'archived', archivedAt: new Date() };

  return Exchange.findOneAndUpdate({ connection: connection._id }, update, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true
  });
};
