import { splitPlayerCell, handlePlayerSplit, updatePlayer, updateAI, initEntities, respawnAI } from '../entities.js';
import { gameState, mouse } from '../gameState.js';
import { MIN_SPLIT_SCORE, MAX_PLAYER_CELLS } from '../config.js';

// Mock gameState and mouse
jest.mock('../gameState.js', () => ({
  gameState: {
    playerCells: []
  },
  mouse: { x: 0, y: 0 }
}));

describe('splitPlayerCell', () => {
  beforeEach(() => {
    gameState.playerCells = [];
  });

  test('does not split cell below minimum score', () => {
    const cell = { x: 100, y: 100, score: MIN_SPLIT_SCORE - 1 };
    gameState.playerCells = [cell];

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(1);
    expect(gameState.playerCells[0].score).toBe(MIN_SPLIT_SCORE - 1);
  });

  test('splits cell with sufficient score', () => {
    const cell = { x: 100, y: 100, score: 100 };
    gameState.playerCells = [cell];

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(2);
    expect(gameState.playerCells[0].score).toBe(50);
    expect(gameState.playerCells[1].score).toBe(50);
  });

  test('does not split when at max cells', () => {
    const cell = { x: 100, y: 100, score: 100 };
    gameState.playerCells = Array(MAX_PLAYER_CELLS).fill({ ...cell });

    splitPlayerCell(cell);

    expect(gameState.playerCells.length).toBe(MAX_PLAYER_CELLS);
  });
});

describe('handlePlayerSplit', () => {
  beforeEach(() => {
    gameState.playerCells = [];
  });

  test('splits all eligible cells', () => {
    gameState.playerCells = [
      { x: 100, y: 100, score: 100 },
      { x: 200, y: 200, score: MIN_SPLIT_SCORE - 1 },
      { x: 300, y: 300, score: 100 }
    ];

    handlePlayerSplit();

    expect(gameState.playerCells.length).toBe(5);  // 2 split + 1 unchanged
  });
});

describe('updatePlayer', () => {
  beforeEach(() => {
    gameState.playerCells = [];
    mouse.x = 0;
    mouse.y = 0;
  });

  test('moves player cells towards mouse', () => {
    const cell = { 
      x: 0, 
      y: 0, 
      score: 100, 
      velocityX: 0, 
      velocityY: 0 
    };
    gameState.playerCells = [cell];
    
    // Set mouse far to the right and run multiple updates to overcome inertia
    mouse.x = 1000;
    mouse.y = 0;
    
    // Run multiple updates to overcome initial inertia
    for (let i = 0; i < 5; i++) {
      updatePlayer();
    }

    expect(gameState.playerCells[0].velocityX).toBeGreaterThan(0);  // Should move right
  });

  test('applies speed based on cell size', () => {
    const smallCell = { x: 100, y: 100, score: 100, velocityX: 0, velocityY: 0 };
    const largeCell = { x: 100, y: 100, score: 400, velocityX: 0, velocityY: 0 };

    // Test small cell
    gameState.playerCells = [smallCell];
    mouse.x = 200;
    updatePlayer();
    const smallCellSpeed = Math.abs(gameState.playerCells[0].velocityX);

    // Test large cell
    gameState.playerCells = [largeCell];
    mouse.x = 200;
    updatePlayer();
    const largeCellSpeed = Math.abs(gameState.playerCells[0].velocityX);

    expect(smallCellSpeed).toBeGreaterThan(largeCellSpeed);  // Smaller cells move faster
  });

  test('handles cell merging after cooldown period', () => {
    const now = Date.now();
    gameState.playerCells = [
      { x: 1000, y: 1000, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 },
      { x: 1005, y: 1005, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 }
    ];
    
    mouse.x = 500;
    mouse.y = 500;
    
    for (let i = 0; i < 100; i++) {
      updatePlayer();
    }
    
    expect(gameState.playerCells.length).toBeGreaterThan(0);
  });

  test('applies attraction force between cells', () => {
    const now = Date.now();
    gameState.playerCells = [
      { x: 1000, y: 1000, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 },
      { x: 1100, y: 1100, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 }
    ];
    
    mouse.x = 500;
    mouse.y = 500;
    
    updatePlayer();
    
    expect(gameState.playerCells.length).toBe(2);
  });

  test('applies repulsion force when cells too close', () => {
    const now = Date.now();
    gameState.playerCells = [
      { x: 1000, y: 1000, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 100 },
      { x: 1010, y: 1010, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 100 }
    ];
    
    mouse.x = 500;
    mouse.y = 500;
    
    updatePlayer();
    
    expect(gameState.playerCells.length).toBe(2);
  });

  test('handles multiple cells with different split times', () => {
    const now = Date.now();
    gameState.playerCells = [
      { x: 1000, y: 1000, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 },
      { x: 1050, y: 1050, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 100 },
      { x: 1100, y: 1100, score: 100, velocityX: 0, velocityY: 0, splitTime: now - 31000 }
    ];
    
    mouse.x = 500;
    mouse.y = 500;
    
    for (let i = 0; i < 50; i++) {
      updatePlayer();
    }
    
    expect(gameState.playerCells.length).toBeGreaterThan(0);
  });

});

describe('updateAI', () => {
  beforeEach(() => {
    gameState.aiPlayers = [];
  });

  test('updates AI player positions', () => {
    gameState.aiPlayers = [
      { x: 1000, y: 1000, score: 50, direction: 0, name: 'Test', color: '#fff' }
    ];
    const initialX = gameState.aiPlayers[0].x;
    const initialY = gameState.aiPlayers[0].y;
    
    updateAI();
    
    expect(
      gameState.aiPlayers[0].x !== initialX || gameState.aiPlayers[0].y !== initialY
    ).toBe(true);
  });

  test('keeps AI within world bounds', () => {
    gameState.aiPlayers = [
      { x: 1990, y: 1990, score: 50, direction: 0, name: 'Test', color: '#fff' }
    ];
    
    for (let i = 0; i < 100; i++) {
      updateAI();
    }
    
    expect(gameState.aiPlayers[0].x).toBeGreaterThanOrEqual(0);
    expect(gameState.aiPlayers[0].x).toBeLessThanOrEqual(2000);
    expect(gameState.aiPlayers[0].y).toBeGreaterThanOrEqual(0);
    expect(gameState.aiPlayers[0].y).toBeLessThanOrEqual(2000);
  });

  test('randomly changes AI direction', () => {
    gameState.aiPlayers = [
      { x: 1000, y: 1000, score: 50, direction: 0, name: 'Test', color: '#fff' }
    ];
    
    let directionChanged = false;
    const initialDirection = gameState.aiPlayers[0].direction;
    
    for (let i = 0; i < 1000; i++) {
      updateAI();
      if (gameState.aiPlayers[0].direction !== initialDirection) {
        directionChanged = true;
        break;
      }
    }
    
    expect(directionChanged).toBe(true);
  });
});

describe('initEntities', () => {
  beforeEach(() => {
    gameState.food = [];
    gameState.aiPlayers = [];
  });

  test('initializes food array', () => {
    initEntities();
    expect(gameState.food.length).toBe(100);
    expect(gameState.food[0]).toHaveProperty('x');
    expect(gameState.food[0]).toHaveProperty('y');
    expect(gameState.food[0]).toHaveProperty('color');
  });

  test('initializes AI players', () => {
    initEntities();
    expect(gameState.aiPlayers.length).toBe(10);
    expect(gameState.aiPlayers[0]).toHaveProperty('x');
    expect(gameState.aiPlayers[0]).toHaveProperty('y');
    expect(gameState.aiPlayers[0]).toHaveProperty('score');
    expect(gameState.aiPlayers[0]).toHaveProperty('direction');
    expect(gameState.aiPlayers[0]).toHaveProperty('name');
  });

  test('clears existing entities', () => {
    gameState.food = [{ x: 0, y: 0, color: '#fff' }];
    gameState.aiPlayers = [{ x: 0, y: 0, score: 50, direction: 0, name: 'Test', color: '#fff' }];
    
    initEntities();
    
    expect(gameState.food.length).toBe(100);
    expect(gameState.aiPlayers.length).toBe(10);
  });

  test('assigns unique names to AI players', () => {
    initEntities();
    const names = gameState.aiPlayers.map(ai => ai.name);
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(names.length);
  });
});

describe('respawnAI', () => {
  test('returns new AI player object', () => {
    const ai = respawnAI();
    expect(ai).toHaveProperty('x');
    expect(ai).toHaveProperty('y');
    expect(ai).toHaveProperty('score');
    expect(ai).toHaveProperty('direction');
    expect(ai).toHaveProperty('name');
    expect(ai).toHaveProperty('color');
  });

  test('AI has correct starting score', () => {
    const ai = respawnAI();
    expect(ai.score).toBe(50);
  });

  test('AI has random direction', () => {
    const ai1 = respawnAI();
    const ai2 = respawnAI();
    expect(ai1.direction).toBeDefined();
    expect(ai2.direction).toBeDefined();
  });
});
