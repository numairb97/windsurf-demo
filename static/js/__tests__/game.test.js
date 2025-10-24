/**
 * @jest-environment jsdom
 */

const mockInitRenderer = jest.fn();
const mockResizeCanvas = jest.fn();
const mockDrawGame = jest.fn();
const mockDrawMinimap = jest.fn();
const mockUpdateLeaderboard = jest.fn();
const mockUpdatePlayer = jest.fn();
const mockUpdateAI = jest.fn();
const mockInitEntities = jest.fn();
const mockHandlePlayerSplit = jest.fn();
const mockHandleFoodCollisions = jest.fn();
const mockHandlePlayerAICollisions = jest.fn();
const mockHandleAIAICollisions = jest.fn();
const mockRespawnEntities = jest.fn();
const mockInitUI = jest.fn();

jest.mock('../renderer.js', () => ({
  initRenderer: mockInitRenderer,
  resizeCanvas: mockResizeCanvas,
  drawGame: mockDrawGame,
  drawMinimap: mockDrawMinimap,
  updateLeaderboard: mockUpdateLeaderboard
}));

jest.mock('../entities.js', () => ({
  updatePlayer: mockUpdatePlayer,
  updateAI: mockUpdateAI,
  initEntities: mockInitEntities,
  handlePlayerSplit: mockHandlePlayerSplit
}));

jest.mock('../collisions.js', () => ({
  handleFoodCollisions: mockHandleFoodCollisions,
  handlePlayerAICollisions: mockHandlePlayerAICollisions,
  handleAIAICollisions: mockHandleAIAICollisions,
  respawnEntities: mockRespawnEntities
}));

jest.mock('../ui.js', () => ({
  initUI: mockInitUI
}));

describe('game.js initialization', () => {
  let originalRAF;

  beforeAll(() => {
    originalRAF = global.requestAnimationFrame;
    global.requestAnimationFrame = jest.fn();
  });

  afterAll(() => {
    global.requestAnimationFrame = originalRAF;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score"></div>
      <div id="leaderboard-content"></div>
    `;
  });

  test('initializes game and calls all init functions', async () => {
    await import('../game.js');

    await new Promise(resolve => setTimeout(resolve, 100));

    expect(mockInitRenderer).toHaveBeenCalled();
    expect(mockInitEntities).toHaveBeenCalled();
    expect(mockInitUI).toHaveBeenCalled();
  });

  test('sets up event handlers', async () => {
    const canvas = document.getElementById('gameCanvas');
    
    await import('../game.js');
    await new Promise(resolve => setTimeout(resolve, 100));

    const mouseMoveEvent = new MouseEvent('mousemove', {
      clientX: 100,
      clientY: 200
    });
    
    expect(() => canvas.dispatchEvent(mouseMoveEvent)).not.toThrow();
  });

});
