import { jest } from '@jest/globals';

jest.mock('../gameState.js', () => ({
  gameState: {
    playerCells: [{ x: 1000, y: 1000, score: 100, velocityX: 0, velocityY: 0 }],
    aiPlayers: [],
    food: []
  },
  mouse: { x: 0, y: 0 }
}));

jest.mock('../renderer.js', () => ({
  initRenderer: jest.fn(),
  resizeCanvas: jest.fn(),
  drawGame: jest.fn(),
  drawMinimap: jest.fn(),
  updateLeaderboard: jest.fn()
}));

jest.mock('../entities.js', () => ({
  updatePlayer: jest.fn(),
  updateAI: jest.fn(),
  initEntities: jest.fn(),
  handlePlayerSplit: jest.fn()
}));

jest.mock('../collisions.js', () => ({
  handleFoodCollisions: jest.fn(),
  handlePlayerAICollisions: jest.fn(),
  handleAIAICollisions: jest.fn(),
  respawnEntities: jest.fn()
}));

jest.mock('../ui.js', () => ({
  initUI: jest.fn()
}));

Object.defineProperty(window, 'requestAnimationFrame', {
  writable: true,
  value: jest.fn(cb => setTimeout(cb, 16))
});

describe('Game initialization', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score"></div>
      <div id="leaderboard-content"></div>
    `;
    jest.clearAllMocks();
  });

  test('initializes all game components', async () => {
    const { initRenderer, initEntities } = await import('../renderer.js');
    const { initUI } = await import('../ui.js');
    
    await import('../game.js');
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(initRenderer).toHaveBeenCalled();
    expect(initEntities).toHaveBeenCalled();
    expect(initUI).toHaveBeenCalled();
  });

  test('handles missing DOM elements gracefully', () => {
    document.body.innerHTML = ''; // Remove all elements
    
    expect(() => {
      import('../game.js');
    }).not.toThrow();
  });
});
