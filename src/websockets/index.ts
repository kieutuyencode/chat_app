import * as signalR from '@microsoft/signalr';
import {WEBSOCKET_URL} from '~/constants';

export const connection = new signalR.HubConnectionBuilder()
  .withUrl(WEBSOCKET_URL)
  .build();

export const TargetConnect = 'connect';

export const EventUserConnection = 'userConnection';
export const EventMessageReceived = 'messageReceived';
export const EventMessageSeen = 'messageSeen';
