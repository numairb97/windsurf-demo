import { jest } from '@jest/globals';

const mockContext = {
  clearRect: jest.fn(),
  fillRect: jest.fn(),
  beginPath: jest.fn(),
  arc: jest.fn(),
  fill: jest.fn(),
  fillText: jest.fn(),
  save: jest.fn(),
  restore: jest.fn(),
  translate: jest.fn(),
  scale: jest.fn()
};

const mockCanvas = {
  getContext: jest.fn(() => mockContext),
  width: 800,
  height: 600
};

describe('Renderer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score"></div>
      <div id="leaderboard-content"></div>
    `;
    
    jest.spyOn(document, 'getElementById').mockImplementation((id) => {
      if (id === 'gameCanvas' || id === 'minimap') {
        return mockCanvas;
      }
      return document.createElement('div');
    });
  });

  test('initializes renderer with DOM elements', async () => {
    const { initRenderer } = await import('../renderer.js');
    
    const elements = {
      gameCanvas: mockCanvas,
      minimapCanvas: mockCanvas,
      scoreElement: document.createElement('div'),
      leaderboardContent: document.createElement('div')
    };
    
    expect(() => initRenderer(elements)).not.toThrow();
  });

  test('canvas operations are called during rendering', async () => {
    const { drawGame } = await import('../renderer.js');
    
    // Mock gameState
    jest.doMock('../gameState.js', () => ({
      gameState: {
        playerCells: [{ x: 100, y: 100, score: 100 }],
        aiPlayers: [{ x: 200, y: 200, score: 50 }],
        food: [{ x: 300, y: 300 }]
      }
    }));
    
    drawGame();
    
    expect(mockContext.clearRect).toHaveBeenCalled();
  });
});
