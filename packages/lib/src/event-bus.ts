import { mitt } from '@jswork/event-mitt';
import type { EventMittNamespace } from '@jswork/event-mitt';
import { DEFAULT_NAME } from './constants';

/**
 * One bus for all instances: a command is addressed by `${name}:${event}`,
 * so several charts can live on the same page without colliding.
 */
export const eventBus: EventMittNamespace.EventMitt = mitt();

export const channelOf = (inName: string, inEvent: string) => `${inName}:${inEvent}`;

export const execute = (inName: string = DEFAULT_NAME, inEvent: string, inPayload?: unknown) =>
  eventBus.emit(channelOf(inName, inEvent), inPayload);
