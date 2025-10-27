import { EventEmitter } from 'events';

// This is a global event emitter to handle errors across the app.
export const errorEmitter = new EventEmitter();
