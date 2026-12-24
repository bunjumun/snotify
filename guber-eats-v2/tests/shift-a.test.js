import test from 'node:test';
import { runShift } from './shift.js';

test('the demo driver works a 15 minute shift through traffic, seed 21', () => runShift(21));
