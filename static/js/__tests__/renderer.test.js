/**
 * @jest-environment jsdom
 */

import { initRenderer, resizeCanvas, drawGame, drawMinimap, updateLeaderboard } from '../renderer.js';
import { gameState } from '../gameState.js';

const mockContext = {
  clearRect: jest.fn(),
  beginPath: jest.fn(),
  arc: jest.fn(),
  fill: jest.fn(),
  fillRect: jest.fn(),
  strokeRect: jest.fn(),
  save: jest.fn(),
  restore: jest.fn(),
  strokeText: jest.fn(),
  fillText: jest.fn(),
  translate: jest.fn(),
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  font: ''
};

describe('initRenderer', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score">0</div>
      <div id="leaderboard-content"></div>
    `;
    
    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockContext);
  });

  test('initializes with canvas elements', () => {
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };

    expect(() => initRenderer(elements)).not.toThrow();
  });

  test('gets 2d context from canvases', () => {
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };

    initRenderer(elements);
    
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d');
  });
});

describe('resizeCanvas', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score">0</div>
      <div id="leaderboard-content"></div>
    `;
    
    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockContext);
    
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };
    
    initRenderer(elements);
  });

  test('sets canvas dimensions to window size', () => {
    const canvas = document.getElementById('gameCanvas');
    resizeCanvas();
    
    expect(canvas.width).toBe(window.innerWidth);
    expect(canvas.height).toBe(window.innerHeight);
  });
});

describe('drawGame', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score">0</div>
      <div id="leaderboard-content"></div>
    `;
    
    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockContext);
    
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };
    
    initRenderer(elements);
    
    gameState.playerCells = [{ x: 1000, y: 1000, score: 100 }];
    gameState.food = [{ x: 500, y: 500, color: '#ff0000' }];
    gameState.aiPlayers = [{ x: 1500, y: 1500, score: 50, name: 'AI', color: '#00ff00' }];
    gameState.camera = { x: 0, y: 0 };
  });

  test('clears canvas before drawing', () => {
    mockContext.clearRect.mockClear();
    drawGame();
    expect(mockContext.clearRect).toHaveBeenCalled();
  });

  test('updates score display', () => {
    const scoreElement = document.getElementById('score');
    drawGame();
    expect(scoreElement.textContent).toContain('Score:');
    expect(scoreElement.textContent).toContain('100');
  });

  test('draws food items', () => {
    mockContext.arc.mockClear();
    mockContext.fill.mockClear();
    drawGame();
    expect(mockContext.arc).toHaveBeenCalled();
    expect(mockContext.fill).toHaveBeenCalled();
  });

  test('handles empty game state', () => {
    gameState.playerCells = [];
    gameState.food = [];
    gameState.aiPlayers = [];
    
    expect(() => drawGame()).not.toThrow();
  });
});

describe('drawMinimap', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score">0</div>
      <div id="leaderboard-content"></div>
    `;
    
    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockContext);
    
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };
    
    initRenderer(elements);
    
    gameState.playerCells = [{ x: 1000, y: 1000, score: 100 }];
    gameState.aiPlayers = [{ x: 1500, y: 1500, score: 50, name: 'AI', color: '#00ff00' }];
    gameState.camera = { x: 0, y: 0 };
  });

  test('draws minimap background', () => {
    mockContext.fillRect.mockClear();
    drawMinimap();
    expect(mockContext.fillRect).toHaveBeenCalled();
  });

  test('draws viewport rectangle', () => {
    mockContext.strokeRect.mockClear();
    drawMinimap();
    expect(mockContext.strokeRect).toHaveBeenCalled();
  });

  test('draws player and AI positions', () => {
    mockContext.arc.mockClear();
    drawMinimap();
    expect(mockContext.arc).toHaveBeenCalled();
  });
});

describe('updateLeaderboard', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <canvas id="minimap"></canvas>
      <div id="score">0</div>
      <div id="leaderboard-content"></div>
    `;
    
    HTMLCanvasElement.prototype.getContext = jest.fn(() => mockContext);
    
    const elements = {
      gameCanvas: document.getElementById('gameCanvas'),
      minimapCanvas: document.getElementById('minimap'),
      scoreElement: document.getElementById('score'),
      leaderboardContent: document.getElementById('leaderboard-content')
    };
    
    initRenderer(elements);
    
    gameState.playerCells = [{ x: 1000, y: 1000, score: 100 }];
    gameState.playerName = 'Windsurf';
    gameState.aiPlayers = [
      { x: 1500, y: 1500, score: 150, name: 'Cursor', color: '#00ff00' },
      { x: 500, y: 500, score: 50, name: 'VSCode', color: '#0000ff' }
    ];
  });

  test('updates leaderboard HTML', () => {
    const leaderboard = document.getElementById('leaderboard-content');
    updateLeaderboard();
    expect(leaderboard.innerHTML).toBeTruthy();
    expect(leaderboard.innerHTML.length).toBeGreaterThan(0);
  });

  test('shows player in leaderboard', () => {
    const leaderboard = document.getElementById('leaderboard-content');
    updateLeaderboard();
    expect(leaderboard.innerHTML).toContain('Windsurf');
  });

  test('shows AI players in leaderboard', () => {
    const leaderboard = document.getElementById('leaderboard-content');
    updateLeaderboard();
    expect(leaderboard.innerHTML).toContain('Cursor');
  });

  test('sorts players by score', () => {
    const leaderboard = document.getElementById('leaderboard-content');
    updateLeaderboard();
    const html = leaderboard.innerHTML;
    
    const cursorIndex = html.indexOf('Cursor');
    const windsurfIndex = html.indexOf('Windsurf');
    expect(cursorIndex).toBeLessThan(windsurfIndex);
  });

  test('shows top 5 players only', () => {
    gameState.aiPlayers = Array.from({ length: 10 }, (_, i) => ({
      x: 500,
      y: 500,
      score: i * 10,
      name: `AI${i}`,
      color: '#fff'
    }));
    
    const leaderboard = document.getElementById('leaderboard-content');
    updateLeaderboard();
    
    const items = leaderboard.querySelectorAll('.leaderboard-item');
    expect(items.length).toBeLessThanOrEqual(5);
  });
});
