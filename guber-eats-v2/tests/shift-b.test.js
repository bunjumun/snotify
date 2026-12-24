import test from 'node:test';
import { runShift } from './shift.js';

test('the demo driver works a 15 minute shift through traffic, seed 22', () => runShift(22));
