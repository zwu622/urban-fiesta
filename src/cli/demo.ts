#!/usr/bin/env node
/**
 * Toody CLI Demo
 *
 * Demonstrates the core game loop:
 * 1. Load/initialize settings
 * 2. Generate or fetch cached DailyFortune
 * 3. Display mascot announcement
 * 4. Allow user to log actions
 * 5. Write ChronicleEntry
 * 6. Verify determinism (re-run shows same fortune)
 *
 * Usage:
 *   npm run demo -- --date 2026-01-31 --timezone America/Los_Angeles
 */

import { Command } from 'commander';
import * as readline from 'readline';
import { runMigrations } from '../storage/migrate.js';
import { getSettingsRepository } from '../storage/repositories/settings-repository.js';
import { getFortuneEngine } from '../core/fortune/engine.js';
import { getChronicleService, ACTION_NAMES } from '../core/chronicle/index.js';
import { getGardeningActivity } from '../activities/gardening/index.js';
import type { ActionType, DailyFortune, UserSettings } from '../models/types.js';
import { ALL_ACTION_TYPES } from '../models/types.js';

// ============================================================
// CLI Setup
// ============================================================

const program = new Command();

program
  .name('toody-demo')
  .description('Toody CLI Demo - Deterministic Daily Fortune Game')
  .version('0.1.0')
  .option('-d, --date <date>', 'Date in YYYY-MM-DD format (default: today)')
  .option('-t, --timezone <tz>', 'Timezone (default: from settings or UTC)')
  .option('--verify', 'Verify determinism by fetching fortune twice')
  .parse(process.argv);

const options = program.opts();

// ============================================================
// Helpers
// ============================================================

function getLocalDate(timezone: string): string {
  const date = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

function printDivider(char = '─', length = 50): void {
  console.log(char.repeat(length));
}

function printMascotAnnouncement(fortune: DailyFortune, commentary: string): void {
  console.log();
  printDivider('═');
  console.log('  🐸 Toody · 你的土地');
  printDivider('─');
  console.log();

  // Date info
  console.log(`  📅 ${fortune.date}`);
  console.log(`  🌙 ${fortune.lunarDate}`);
  if (fortune.solarTerm) {
    console.log(`  🌿 节气：${fortune.solarTerm}`);
  }

  console.log();

  // Fortune tier
  const tierEmoji = {
    GREAT: '🌟',
    GOOD: '☀️',
    NEUTRAL: '⛅',
    AVOID: '🌧️',
  };
  const tierName = {
    GREAT: '大吉',
    GOOD: '吉',
    NEUTRAL: '平',
    AVOID: '不宜',
  };
  console.log(`  ${tierEmoji[fortune.fortuneTier]} 今日运势：${tierName[fortune.fortuneTier]}`);
  console.log();
  console.log(`  「${commentary}」`);
  console.log();

  // Recommended actions
  if (fortune.recommendedActions.length > 0) {
    const actions = fortune.recommendedActions.map(a => ACTION_NAMES[a] || a);
    console.log(`  ✅ 宜：${actions.join('、')}`);
  }

  // Taboo actions
  if (fortune.tabooActions.length > 0) {
    const actions = fortune.tabooActions.map(a => ACTION_NAMES[a] || a);
    console.log(`  ❌ 忌：${actions.join('、')}`);
  }

  console.log();
  printDivider('═');
  console.log();
}

async function promptForActions(): Promise<ActionType[]> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    console.log('可选动作：');
    ALL_ACTION_TYPES.forEach((action, index) => {
      console.log(`  ${index + 1}. ${ACTION_NAMES[action]} (${action})`);
    });
    console.log('  0. 不做任何事（休息）');
    console.log();

    rl.question('请输入动作编号（多个用逗号分隔，如 1,3,4）：', (answer) => {
      rl.close();

      if (!answer.trim() || answer.trim() === '0') {
        resolve([]);
        return;
      }

      const indices = answer.split(',')
        .map(s => parseInt(s.trim(), 10))
        .filter(n => !isNaN(n) && n >= 1 && n <= ALL_ACTION_TYPES.length);

      const actions = indices.map(i => ALL_ACTION_TYPES[i - 1]).filter((a): a is ActionType => a !== undefined);
      resolve(actions);
    });
  });
}

// ============================================================
// Main
// ============================================================

async function main(): Promise<void> {
  console.log();
  console.log('初始化 Toody...');

  // Run migrations
  runMigrations();

  // Load settings
  const settingsRepo = getSettingsRepository();
  let settings = settingsRepo.get();

  // Override timezone if provided
  if (options.timezone) {
    settings = settingsRepo.update({ timezone: options.timezone });
  }

  const timezone = settings.timezone;
  const date = options.date || getLocalDate(timezone);

  console.log(`日期：${date}`);
  console.log(`时区：${timezone}`);
  console.log();

  // Get fortune engine
  const engine = getFortuneEngine();

  // Generate or fetch cached fortune
  console.log('获取今日运势...');
  const result = engine.getDailyFortune({
    gregorianDate: date,
    timezone,
    settings,
  });

  if (result.fromCache) {
    console.log('✓ 从缓存读取（确定性验证通过）');
  } else {
    console.log('✓ 首次生成并缓存');
  }

  // Get commentary text
  const commentary = engine.getCommentaryText(result.fortune.commentaryId);

  // Display mascot announcement
  printMascotAnnouncement(result.fortune, commentary);

  // Verify determinism if requested
  if (options.verify) {
    console.log('验证确定性...');
    const result2 = engine.getDailyFortune({
      gregorianDate: date,
      timezone,
      settings,
    });

    const isIdentical = JSON.stringify(result.fortune) === JSON.stringify(result2.fortune);
    if (isIdentical && result2.fromCache) {
      console.log('✓ 确定性验证通过：两次获取结果完全一致');
    } else {
      console.error('✗ 确定性验证失败！');
      console.error('第一次结果:', JSON.stringify(result.fortune, null, 2));
      console.error('第二次结果:', JSON.stringify(result2.fortune, null, 2));
      process.exit(1);
    }
    console.log();
  }

  // Get activity suggestions
  const gardeningActivity = getGardeningActivity();
  const suggestions = gardeningActivity.getTodaySuggestions(result.fortune, {
    date,
    time: new Date().toTimeString().split(' ')[0] || '12:00:00',
    timezone,
  });

  console.log('园艺活动建议：');
  suggestions.forEach(action => {
    console.log(`  • ${ACTION_NAMES[action]}`);
  });
  console.log();

  // Prompt for actions (interactive mode)
  if (process.stdin.isTTY) {
    const selectedActions = await promptForActions();

    // Log actions to chronicle
    const chronicleService = getChronicleService();

    if (selectedActions.length === 0) {
      console.log();
      console.log('今日休息。');
      chronicleService.logActions(date, [], 'gardening', result.fortune.fortuneTier);
    } else {
      const actionNames = selectedActions.map(a => ACTION_NAMES[a]);
      console.log();
      console.log(`记录动作：${actionNames.join('、')}`);
      chronicleService.logActions(date, selectedActions, 'gardening', result.fortune.fortuneTier);
    }

    // Show chronicle entry
    const entry = chronicleService.getEntry(date);
    if (entry) {
      console.log();
      console.log('今日记录：');
      console.log(`  日期：${entry.date}`);
      console.log(`  运势：${entry.fortuneTier}`);
      console.log(`  动作：${entry.actionsTaken.length > 0 ? entry.actionsTaken.map(a => ACTION_NAMES[a]).join('、') : '无'}`);
    }
  } else {
    console.log('（非交互模式，跳过动作输入）');
  }

  console.log();
  console.log('Done! 明日再见 🐸');
  console.log();
}

// Run
main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
