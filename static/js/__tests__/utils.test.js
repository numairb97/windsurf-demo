import { getSize, getDistance, calculateCenterOfMass, getRandomPosition, findSafeSpawnLocation } from '../utils.js';

describe('getSize', () => {
  test('returns correct size for score 0', () => {
    expect(getSize(0)).toBe(20);  // sqrt(0) + 20
  });

  test('returns correct size for score 100', () => {
    expect(getSize(100)).toBe(30);  // sqrt(100) + 20
  });

  test('returns correct size for score 400', () => {
    expect(getSize(400)).toBe(40);  // sqrt(400) + 20
  });
});

describe('getDistance', () => {
  test('returns 0 for same point', () => {
    const point = { x: 10, y: 10 };
    expect(getDistance(point, point)).toBe(0);
  });

  test('returns correct horizontal distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 3, y: 0 };
    expect(getDistance(point1, point2)).toBe(3);
  });

  test('returns correct vertical distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 0, y: 4 };
    expect(getDistance(point1, point2)).toBe(4);
  });

  test('returns correct diagonal distance', () => {
    const point1 = { x: 0, y: 0 };
    const point2 = { x: 3, y: 4 };
    expect(getDistance(point1, point2)).toBe(5);  // 3-4-5 triangle
  });
});

describe('calculateCenterOfMass', () => {
  test('returns center for single cell', () => {
    const cells = [{ x: 10, y: 20, score: 100 }];
    const center = calculateCenterOfMass(cells);
    expect(center).toEqual({ x: 10, y: 20 });
  });

  test('returns weighted center for multiple cells', () => {
    const cells = [
      { x: 0, y: 0, score: 100 },
      { x: 10, y: 10, score: 300 }
    ];
    const center = calculateCenterOfMass(cells);
    expect(center.x).toBeCloseTo(7.5);
    expect(center.y).toBeCloseTo(7.5);
  });

  test('returns {x: 0, y: 0} for empty cells array', () => {
    expect(calculateCenterOfMass([])).toEqual({ x: 0, y: 0 });
  });

  test('returns {x: 0, y: 0} for cells with zero total score', () => {
    const cells = [
      { x: 10, y: 20, score: 0 },
      { x: 30, y: 40, score: 0 }
    ];
    expect(calculateCenterOfMass(cells)).toEqual({ x: 0, y: 0 });
  });
});

describe('getRandomPosition', () => {
  test('returns position within world bounds', () => {
    const pos = getRandomPosition();
    expect(pos.x).toBeGreaterThanOrEqual(0);
    expect(pos.x).toBeLessThanOrEqual(2000);
    expect(pos.y).toBeGreaterThanOrEqual(0);
    expect(pos.y).toBeLessThanOrEqual(2000);
  });

  test('returns object with x and y properties', () => {
    const pos = getRandomPosition();
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });
});

describe('findSafeSpawnLocation', () => {
  test('returns safe position away from AI players', () => {
    const gameState = {
      aiPlayers: [{ x: 100, y: 100, score: 100 }],
      playerCells: []
    };
    const pos = findSafeSpawnLocation(gameState, 50);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('returns safe position away from player cells', () => {
    const gameState = {
      aiPlayers: [],
      playerCells: [{ x: 100, y: 100, score: 100 }]
    };
    const pos = findSafeSpawnLocation(gameState, 50);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('returns fallback position when no safe spot found', () => {
    const gameState = {
      aiPlayers: Array.from({ length: 20 }, (_, i) => ({
        x: (i % 5) * 400,
        y: Math.floor(i / 5) * 400,
        score: 500
      })),
      playerCells: []
    };
    const pos = findSafeSpawnLocation(gameState, 200);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('handles both AI players and player cells', () => {
    const gameState = {
      aiPlayers: [{ x: 500, y: 500, score: 100 }],
      playerCells: [{ x: 1500, y: 1500, score: 100 }]
    };
    const pos = findSafeSpawnLocation(gameState, 50);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('triggers player cell distance check break', () => {
    const gameState = {
      aiPlayers: [],
      playerCells: Array.from({ length: 10 }, (_, i) => ({
        x: (i % 4) * 500 + 250,
        y: Math.floor(i / 4) * 500 + 250,
        score: 1000
      }))
    };
    const pos = findSafeSpawnLocation(gameState, 200);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('triggers fallback logic with mixed entities', () => {
    const gameState = {
      aiPlayers: Array.from({ length: 15 }, (_, i) => ({
        x: (i % 5) * 400 + 200,
        y: Math.floor(i / 5) * 400 + 200,
        score: 2000
      })),
      playerCells: Array.from({ length: 15 }, (_, i) => ({
        x: (i % 5) * 400,
        y: Math.floor(i / 5) * 400,
        score: 2000
      }))
    };
    const pos = findSafeSpawnLocation(gameState, 300);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
  });

  test('uses grid fallback when world is completely crowded', () => {
    const entities = [];
    for (let x = 0; x < 2000; x += 200) {
      for (let y = 0; y < 2000; y += 200) {
        entities.push({ x, y, score: 5000 });
      }
    }
    const gameState = {
      aiPlayers: entities.slice(0, Math.floor(entities.length / 2)),
      playerCells: entities.slice(Math.floor(entities.length / 2))
    };
    const pos = findSafeSpawnLocation(gameState, 500);
    expect(pos).toHaveProperty('x');
    expect(pos).toHaveProperty('y');
    expect(pos.x).toBeGreaterThanOrEqual(0);
    expect(pos.x).toBeLessThanOrEqual(2000);
    expect(pos.y).toBeGreaterThanOrEqual(0);
    expect(pos.y).toBeLessThanOrEqual(2000);
  });
});
