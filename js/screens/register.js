// Registers every screen with the router.

import * as router from '../router.js';
import * as onboarding from './onboarding.js';
import * as today from './today.js';
import * as story from './story.js';
import * as profile from './profile.js';
import * as settings from './settings.js';
import * as chapter from './chapter.js';
import * as task from './task.js';
import * as reflection from './reflection.js';
import * as reward from './reward.js';

export function registerScreens() {
  router.register('/onboarding', onboarding.render);
  router.register('/today', today.render);
  router.register('/story', story.render);
  router.register('/you', profile.render);
  router.register('/settings', settings.render);
  router.register('/chapter', chapter.render);
  router.register('/replay', chapter.renderReplay);
  router.register('/task', task.render);
  router.register('/upgrade', task.renderUpgrade);
  router.register('/reflect', reflection.render);
  router.register('/reward', reward.render);
}
