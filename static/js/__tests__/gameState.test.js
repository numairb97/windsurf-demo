describe('GameState', () => {
  test('initializes with default player cell', async () => {
    const { gameState } = await import('../gameState.js');
    
    expect(gameState.playerCells).toHaveLength(1);
    expect(gameState.playerCells[0]).toHaveProperty('x');
    expect(gameState.playerCells[0]).toHaveProperty('y');
    expect(gameState.playerCells[0]).toHaveProperty('score');
    expect(gameState.playerCells[0].score).toBe(100); // STARTING_SCORE
  });

  test('initializes with correct player name', async () => {
    const { gameState } = await import('../gameState.js');
    
    expect(gameState.playerName).toBe('Windsurf');
  });

  test('initializes camera at origin', async () => {
    const { gameState } = await import('../gameState.js');
    
    expect(gameState.camera.x).toBe(0);
    expect(gameState.camera.y).toBe(0);
  });

  test('initializes empty arrays for entities', async () => {
    const { gameState } = await import('../gameState.js');
    
    expect(gameState.food).toEqual([]);
    expect(gameState.aiPlayers).toEqual([]);
  });

  test('mouse object is initialized', async () => {
    const { mouse } = await import('../gameState.js');
    
    expect(mouse).toHaveProperty('x');
    expect(mouse).toHaveProperty('y');
    expect(mouse.x).toBe(0);
    expect(mouse.y).toBe(0);
  });
});
