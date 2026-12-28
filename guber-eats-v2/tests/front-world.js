/* The things behind and in front of every real house, for tests. */
import { city, map } from './world.js';

const { readBuildings } = await import('../src/buildings.js'), { behind, openGround } = await import('../src/behind.js');
export const readBuildingsOf = () => readBuildings(map.buildings).flatMap((b) => behind(b, { streetAt: (x, z) => city.street(x, z), free: (...at) => openGround(city, ...at) }));
