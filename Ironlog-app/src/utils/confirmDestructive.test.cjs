const test = require('node:test');
const assert = require('node:assert/strict');
const { confirmDestructive } = require('./confirmDestructive.js');

test('runs destructive action after web confirmation', () => {
  let confirmed = false;

  confirmDestructive({
    title: 'Delete goal?',
    message: 'This cannot be undone.',
    isWeb: true,
    confirm: () => true,
    alert: () => {
      throw new Error('native alert should not be used on web');
    },
    onConfirm: () => {
      confirmed = true;
    }
  });

  assert.equal(confirmed, true);
});

test('does not run destructive action when web confirmation is cancelled', () => {
  let confirmed = false;

  confirmDestructive({
    title: 'Delete log?',
    message: 'This cannot be undone.',
    isWeb: true,
    confirm: () => false,
    alert: () => {
      throw new Error('native alert should not be used on web');
    },
    onConfirm: () => {
      confirmed = true;
    }
  });

  assert.equal(confirmed, false);
});

test('uses native alert buttons outside web', () => {
  let buttons;

  confirmDestructive({
    title: 'Delete log?',
    message: 'This cannot be undone.',
    isWeb: false,
    confirm: () => {
      throw new Error('web confirm should not be used outside web');
    },
    alert: (_title, _message, nextButtons) => {
      buttons = nextButtons;
    },
    onConfirm: () => {}
  });

  assert.equal(buttons.length, 2);
  assert.equal(buttons[1].text, 'Delete');
  assert.equal(typeof buttons[1].onPress, 'function');
});
