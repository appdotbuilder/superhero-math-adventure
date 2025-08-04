
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { superheroThemesTable } from '../db/schema';
import { getSuperheroThemes } from '../handlers/get_superhero_themes';

describe('getSuperheroThemes', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no themes exist', async () => {
    const result = await getSuperheroThemes();
    expect(result).toEqual([]);
  });

  it('should return all superhero themes', async () => {
    // Create test themes
    await db.insert(superheroThemesTable)
      .values([
        {
          name: 'Lightning Hero',
          description: 'Master of lightning and speed',
          primary_color: '#FFD700',
          secondary_color: '#4169E1',
          icon_url: 'https://example.com/lightning.png',
          background_url: 'https://example.com/lightning-bg.jpg',
          power_description: 'Can move at lightning speed and control electricity'
        },
        {
          name: 'Fire Guardian',
          description: 'Controller of flames and heat',
          primary_color: '#FF4500',
          secondary_color: '#8B0000',
          icon_url: null,
          background_url: null,
          power_description: 'Commands fire and can withstand extreme heat'
        }
      ])
      .execute();

    const result = await getSuperheroThemes();

    expect(result).toHaveLength(2);
    
    // Check first theme
    const lightningTheme = result.find(theme => theme.name === 'Lightning Hero');
    expect(lightningTheme).toBeDefined();
    expect(lightningTheme!.description).toBe('Master of lightning and speed');
    expect(lightningTheme!.primary_color).toBe('#FFD700');
    expect(lightningTheme!.secondary_color).toBe('#4169E1');
    expect(lightningTheme!.icon_url).toBe('https://example.com/lightning.png');
    expect(lightningTheme!.background_url).toBe('https://example.com/lightning-bg.jpg');
    expect(lightningTheme!.power_description).toBe('Can move at lightning speed and control electricity');
    expect(lightningTheme!.id).toBeDefined();
    expect(lightningTheme!.created_at).toBeInstanceOf(Date);

    // Check second theme
    const fireTheme = result.find(theme => theme.name === 'Fire Guardian');
    expect(fireTheme).toBeDefined();
    expect(fireTheme!.description).toBe('Controller of flames and heat');
    expect(fireTheme!.primary_color).toBe('#FF4500');
    expect(fireTheme!.secondary_color).toBe('#8B0000');
    expect(fireTheme!.icon_url).toBe(null);
    expect(fireTheme!.background_url).toBe(null);
    expect(fireTheme!.power_description).toBe('Commands fire and can withstand extreme heat');
    expect(fireTheme!.id).toBeDefined();
    expect(fireTheme!.created_at).toBeInstanceOf(Date);
  });

  it('should return themes with all required fields', async () => {
    // Create a theme with minimal required data
    await db.insert(superheroThemesTable)
      .values({
        name: 'Ice Hero',
        description: 'Master of ice and cold',
        primary_color: '#87CEEB',
        secondary_color: '#00CED1',
        icon_url: null,
        background_url: null,
        power_description: 'Can freeze anything and create ice structures'
      })
      .execute();

    const result = await getSuperheroThemes();

    expect(result).toHaveLength(1);
    const theme = result[0];
    
    // Verify all required fields are present
    expect(theme.id).toBeDefined();
    expect(theme.name).toBe('Ice Hero');
    expect(theme.description).toBe('Master of ice and cold');
    expect(theme.primary_color).toBe('#87CEEB');
    expect(theme.secondary_color).toBe('#00CED1');
    expect(theme.icon_url).toBe(null);
    expect(theme.background_url).toBe(null);
    expect(theme.power_description).toBe('Can freeze anything and create ice structures');
    expect(theme.created_at).toBeInstanceOf(Date);
  });
});
