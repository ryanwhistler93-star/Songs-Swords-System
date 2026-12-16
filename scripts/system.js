Hooks.once('init', () => {
  console.log('Songs & Swords | Initializing…');

  const systemData = {
    name: 'd100-system',
    label: 'Songs & Swords'
  };

  game.d100System = systemData;
  game.songsAndSwords = systemData; // preferred name; game.d100System kept as an alias for existing macros

  // ---------------------------------------------------------------------
  // Condition registry
  // Each condition is applied to an actor as an ActiveEffect carrying
  // flags['d100-system'].condition (the key below) and, for stackable
  // conditions, flags['d100-system'].stacks (an integer >= 1).
  // ---------------------------------------------------------------------
  const CONDITION_DEFS = {
    bleeding: {
      key: 'bleeding', label: 'Bleeding', icon: 'icons/svg/blood.svg', stackable: true,
      description: 'At the start of your turn, take 1d4 direct Slashing or Piercing damage per stack (ignores Defense, Resistances still apply). A Major Action Medicine Check removes all stacks on success.',
      dot: { die: 'd4', damageType: 'slashing', ignoreDefense: true }
    },
    blinded: {
      key: 'blinded', label: 'Blinded', icon: 'icons/svg/blind.svg', stackable: true,
      description: 'Attack Checks and Reactions (and, at DM discretion, some Saves) are made with 3 Swords per rank.',
      ownSwordsPerStack: 3
    },
    burning: {
      key: 'burning', label: 'Burning', icon: 'icons/svg/fire.svg', stackable: true,
      description: 'At the start of your turn, take 1d6 direct Fire damage per stack (ignores Defense, Resistances still apply). Spend 2 Movement to Stop, Drop & Roll and remove all stacks.',
      dot: { die: 'd6', damageType: 'fire', ignoreDefense: true }
    },
    charmed: {
      key: 'charmed', label: 'Charmed', icon: 'icons/svg/eye.svg', stackable: false,
      description: 'You see enemies as friends. Enemies interacting with you get 10 Songs to Checks. End of turn: Observation or Majesty Save (DM choice) ends the condition.',
      endOfTurnSave: { attribute: null, removesAll: true, label: 'Observation or Majesty (DM choice)' }
    },
    cursed: {
      key: 'cursed', label: 'Cursed', icon: 'icons/svg/sun.svg', stackable: true,
      description: 'The first time you fail a Check or Save each turn, take direct damage (Defense does not apply, Resistances do). Removal is condition-specific. Damage must be triggered manually by the DM.',
      manualTrigger: true
    },
    dazed: {
      key: 'dazed', label: 'Dazed', icon: 'icons/svg/daze.svg', stackable: true,
      description: 'Movement is reduced by 3 per stack. Only a Major Action or a Quick Action may be taken this turn, not both. End of turn: remove one rank automatically, then make an Observation Save to remove another.',
      movementPenaltyPerStack: 3,
      endOfTurnSave: { attribute: 'observation', removesAll: false, autoRemoveOne: true }
    },
    deafened: {
      key: 'deafened', label: 'Deafened', icon: 'icons/svg/deaf.svg', stackable: false,
      description: 'Checks and Saves requiring hearing are made with 10 Swords. Abilities requiring you to hear them do not affect you.',
      ownSwordsPerStack: 10
    },
    dying: {
      key: 'dying', label: 'Dying', icon: 'icons/svg/skull.svg', stackable: false,
      description: '',
      autoApplyAtZeroHealth: true
    },
    frightened: {
      key: 'frightened', label: 'Frightened', icon: 'icons/svg/terror.svg', stackable: true,
      description: '5 Swords to Checks per stack. End of turn: Majesty Save removes 1 + Degrees of Success stacks.',
      ownSwordsPerStack: 5,
      endOfTurnSave: { attribute: 'majesty', removesAll: false, removeByDegrees: true }
    },
    grappled: {
      key: 'grappled', label: 'Grappled', icon: 'icons/svg/net.svg', stackable: true,
      description: 'Movement is 0. Use your Quick Action to make a Strength or Reflex Check to break free (3 Swords per stack beyond the first).',
      movementOverrideZero: true
    },
    paralyzed: {
      key: 'paralyzed', label: 'Paralyzed', icon: 'icons/svg/paralysis.svg', stackable: false,
      description: 'Movement is 0. Attacks against you get 3 Songs and melee hits are automatic Critical Hits. You automatically fail Strength and Reflex Saves.',
      movementOverrideZero: true,
      autoFailSaves: ['strength', 'reflex'],
      attackerSongsAgainstMelee: 3,
      attackerSongsAgainstRanged: 3
    },
    poisoned: {
      key: 'poisoned', label: 'Poisoned', icon: 'icons/svg/poison.svg', stackable: true,
      description: 'Take 1d4 direct Poison damage per stack at the start of your turn. End of turn: a successful Toughness Save removes all stacks.',
      dot: { die: 'd4', damageType: 'poison' },
      endOfTurnSave: { attribute: 'toughness', removesAll: true }
    },
    prone: {
      key: 'prone', label: 'Prone', icon: 'icons/svg/falling.svg', stackable: false,
      description: 'Costs 2 Movement to stand. Melee attacks against you get 10 Songs and deal an extra die of damage on a hit. Ranged attacks against you get 10 Swords, unless the attacker is elevated and close (DM discretion).',
      attackerSongsAgainstMelee: 10,
      attackerSwordsAgainstRanged: 10
    },
    restrained: {
      key: 'restrained', label: 'Restrained', icon: 'icons/svg/net.svg', stackable: true,
      description: 'Checks (other than breaking free) are made with 3 Swords per stack. Movement is 0. Breaking free uses your Major Action. Attacks against you get 5 Songs.',
      ownSwordsPerStack: 3,
      movementOverrideZero: true,
      attackerSongsAgainstMelee: 5,
      attackerSongsAgainstRanged: 5
    },
    slowed: {
      key: 'slowed', label: 'Slowed', icon: 'icons/svg/frozen.svg', stackable: true,
      description: 'Movement is reduced by 1 per stack. If Movement is reduced to 0, you fall Prone.',
      movementPenaltyPerStack: 1,
      fallsProneAtZeroMovement: true
    },
    unconscious: {
      key: 'unconscious', label: 'Unconscious', icon: 'icons/svg/unconscious.svg', stackable: false,
      description: 'Observation and Majesty Saves, and Reflex Saves against being Ambushed, are made with 15 Swords. Melee attacks against you are automatic Critical Hits and wake you.',
      ownSwordsPerStack: 15
    },
    vexed: {
      key: 'vexed', label: 'Vexed', icon: 'icons/svg/silenced.svg', stackable: false,
      description: 'You cannot cast Spells until this condition is removed.',
      blocksSpellcasting: true
    },
    hidden: {
      key: 'hidden', label: 'Hidden', icon: 'icons/svg/invisible.svg', stackable: false,
      description: 'Gain 5 Songs on Checks enhanced by being unseen. Making an Attack Check immediately reveals you.',
      ownSongsPerStack: 5,
      revealedByAttack: true
    },
    concentration: {
      key: 'concentration', label: 'Concentration', icon: 'icons/svg/aura.svg', stackable: false,
      description: 'You are Concentrating on a Spell or Weapon Technique. If you take damage meeting or exceeding a level-based threshold in a single hit, you must succeed a Toughness Check using a Weapon or Magic Skill to maintain it. You may end Concentration voluntarily at any time — just let the DM know.'
    },
    appraised: {
      key: 'appraised', label: 'Appraised', icon: 'icons/svg/target.svg', stackable: true,
      description: 'You take 2 extra damage per stack from any damage you suffer.',
      takenDamageBonusPerStack: 2
    }
  };
  const CONDITION_LIST = Object.values(CONDITION_DEFS);

  const coreStatusEffects = CONFIG.statusEffects;
  const keptCoreStatusEffects = coreStatusEffects.filter((effect) => ['dead', 'invisible'].includes(effect.id));

  CONFIG.statusEffects = [
    ...CONDITION_LIST.map((condition) => ({
      id: condition.key,
      name: condition.label,
      img: condition.icon,
      flags: { 'd100-system': { condition: condition.key, stacks: 1 } }
    })),
    ...keptCoreStatusEffects
  ];

  game.settings.register('d100-system', 'fate', {
    name: 'Fate',
    hint: 'The shared Fate metacurrency value.',
    scope: 'world',
    config: false,
    type: Number,
    default: 0
  });
  game.settings.register('d100-system', 'fatePosition', {
    name: 'Fate Tracker Position',
    scope: 'client',
    config: false,
    type: Object,
    default: {}
  });

  game.settings.register('d100-system', 'trackers', {
    name: 'Shared Trackers',
    hint: 'GM-managed counters visible to some or all players, optionally linked to specific scenes.',
    scope: 'world',
    config: false,
    type: Array,
    default: []
  });
  game.settings.register('d100-system', 'trackersPanelPosition', {
    name: 'Trackers Panel Position',
    scope: 'client',
    config: false,
    type: Object,
    default: {}
  });

  // Some actions (Scar Roll prompts, shop purchases) need to reach a *different* client
  // than the one that triggered them — the controlling player's own client for Scar Roll,
  // or a GM's client for anything writing to a shop the buyer only has Observer on.
  // game.socket proved unreliable for this (timing/registration issues that couldn't be
  // pinned down even after moving registration to the "ready" hook), so this is routed
  // through a whispered chat message instead — Foundry's core, well-tested document sync
  // guarantees every client sees it, and only the intended recipient acts on it before the
  // message deletes itself.
  const sendD100Relay = async (type, payload, whisperTo) => {
    // Non-empty content: an entirely blank whisper message appears to trip up Foundry's
    // own whisper-notification UI on the receiving end (unrelated to our own logic, but
    // avoided entirely by giving it something, even though it's deleted moments later
    // anyway and never meant to be read).
    await ChatMessage.create({
      content: 'Songs & Swords system message (processing...)',
      whisper: whisperTo,
      flags: { 'd100-system': { relay: { type, payload, senderId: game.user.id } } }
    });
  };

  Hooks.on('createChatMessage', async (message) => {
    const relay = message.flags?.['d100-system']?.relay;
    if (!relay || relay.senderId === game.user.id) return;
    if (relay.type === 'promptScarRoll') {
      const actor = game.actors.get(relay.payload.actorId);
      if (actor?.isOwner) promptScarRoll(actor);
    } else if (relay.type === 'shopPurchase' && game.user.isGM) {
      try {
        await processShopPurchase(relay.payload);
      } catch (error) {
        console.error('Songs & Swords | processShopPurchase failed', error, relay.payload);
        ui.notifications.error('A shop purchase failed to process. See console (F12) for details.');
      }
    } else if (relay.type === 'trackTokenMovement' && game.user.isGM) {
      try {
        await processTokenMovementTracking(relay.payload);
      } catch (error) {
        console.error('Songs & Swords | processTokenMovementTracking failed', error, relay.payload);
      }
    } else if (relay.type === 'groupItemTake' && game.user.isGM) {
      try {
        await processGroupItemTake(relay.payload);
      } catch (error) {
        console.error('Songs & Swords | processGroupItemTake failed', error, relay.payload);
        ui.notifications.error('Taking an item from the group failed to process. See console (F12) for details.');
      }
    } else if (relay.type === 'applyEffect' && game.user.isGM) {
      try {
        await processApplyEffect(relay.payload);
      } catch (error) {
        console.error('Songs & Swords | processApplyEffect failed', error, relay.payload);
        ui.notifications.error('Applying damage/healing failed to process. See console (F12) for details.');
      }
    } else if (relay.type === 'applyCondition' && game.user.isGM) {
      try {
        const actor = resolveActorFromTargetRef(relay.payload);
        if (actor) await applyConditionToActor(actor, relay.payload.conditionKey, relay.payload.stacks);
      } catch (error) {
        console.error('Songs & Swords | applyCondition relay failed', error, relay.payload);
        ui.notifications.error('Applying a condition failed to process. See console (F12) for details.');
      }
    } else if (relay.type === 'applyItemEffects' && game.user.isGM) {
      try {
        await processApplyItemEffects(relay.payload);
      } catch (error) {
        console.error('Songs & Swords | processApplyItemEffects failed', error, relay.payload);
        ui.notifications.error('Applying effects failed to process. See console (F12) for details.');
      }
    } else if (relay.type === 'applyForcedMovement' && game.user.isGM) {
      try {
        const scene = game.scenes.get(relay.payload.sceneId);
        const tokenDocument = scene?.tokens.get(relay.payload.tokenId);
        if (tokenDocument) {
          await tokenDocument.update({ x: relay.payload.x, y: relay.payload.y, elevation: relay.payload.elevation });
        }
      } catch (error) {
        console.error('Songs & Swords | applyForcedMovement relay failed', error, relay.payload);
        ui.notifications.error('Applying forced movement failed to process. See console (F12) for details.');
      }
    }
    // Only the GM can reliably delete a message whispered to (and thus only fully
    // visible/owned by) the GM; leaving it for a non-GM recipient to clean up would
    // often fail silently the same way the direct writes did.
    if (game.user.isGM) {
      try {
        await message.delete();
      } catch (error) {
        console.warn('Songs & Swords | could not delete relay message (harmless, non-blocking)', error);
      }
    }
  });

  const renderFateTracker = () => {
    const existingTracker = document.querySelector('#d100-fate-tracker');
    const fateValue = Math.max(0, Number(game.settings.get('d100-system', 'fate')) || 0);
    const canAdjustFate = !!game.user?.isGM;
    const savedPosition = game.settings.get('d100-system', 'fatePosition') ?? {};

    if (!existingTracker) {
      document.body.insertAdjacentHTML('beforeend', `
        <section id="d100-fate-tracker" class="d100-fate-tracker" aria-label="Fate tracker">
          <strong class="d100-fate-drag-handle" title="Drag to move Fate tracker">Fate</strong>
          <button type="button" data-fate-adjust="-1" aria-label="Decrease Fate">-</button>
          <input type="number" min="0" value="${fateValue}" aria-label="Fate value" ${canAdjustFate ? '' : 'disabled'} />
          <button type="button" data-fate-adjust="1" aria-label="Increase Fate">+</button>
        </section>
      `);
    } else {
      existingTracker.querySelector('input').value = fateValue;
      existingTracker.querySelectorAll('button, input').forEach((element) => {
        element.disabled = !canAdjustFate;
      });
    }

    const tracker = document.querySelector('#d100-fate-tracker');
    if (!tracker) return;
    if (Number.isFinite(Number(savedPosition.left)) && Number.isFinite(Number(savedPosition.top))) {
      tracker.style.left = `${Number(savedPosition.left)}px`;
      tracker.style.top = `${Number(savedPosition.top)}px`;
      tracker.style.right = 'auto';
    }
    if (tracker.dataset.d100Bound) return;
    tracker.dataset.d100Bound = 'true';

    const updateFate = async (value) => {
      const previousValue = Math.max(0, Number(game.settings.get('d100-system', 'fate')) || 0);
      const nextValue = Math.max(0, Number(value) || 0);
      if (nextValue === previousValue) {
        renderFateTracker();
        return;
      }

      await game.settings.set('d100-system', 'fate', nextValue);
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker(),
        content: buildStatusChatCard({
          icon: 'icons/magic/holy/prayer-hands-glowing-yellow.webp',
          title: 'Fate',
          bodyHtml: `<p>Changed from <strong>${previousValue}</strong> to <strong>${nextValue}</strong>.</p>`
        })
      });
      renderFateTracker();
    };

    tracker.querySelectorAll('[data-fate-adjust]').forEach((button) => {
      button.addEventListener('click', async () => {
        const currentValue = Number(tracker.querySelector('input').value) || 0;
        await updateFate(currentValue + Number(button.dataset.fateAdjust));
      });
    });
    tracker.querySelector('input').addEventListener('change', async (event) => {
      await updateFate(event.currentTarget.value);
    });

    const dragHandle = tracker.querySelector('.d100-fate-drag-handle');
    dragHandle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const initialRect = tracker.getBoundingClientRect();
      const offsetX = event.clientX - initialRect.left;
      const offsetY = event.clientY - initialRect.top;

      const moveTracker = (moveEvent) => {
        const maxLeft = Math.max(0, window.innerWidth - initialRect.width);
        const maxTop = Math.max(0, window.innerHeight - initialRect.height);
        const left = Math.min(maxLeft, Math.max(0, moveEvent.clientX - offsetX));
        const top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
        tracker.style.left = `${left}px`;
        tracker.style.top = `${top}px`;
        tracker.style.right = 'auto';
      };
      const savePosition = async () => {
        document.removeEventListener('pointermove', moveTracker);
        const rect = tracker.getBoundingClientRect();
        await game.settings.set('d100-system', 'fatePosition', { left: Math.round(rect.left), top: Math.round(rect.top) });
      };

      document.addEventListener('pointermove', moveTracker);
      document.addEventListener('pointerup', savePosition, { once: true });
    });
  };

  game.d100System.renderFateTracker = renderFateTracker;

  // Whenever a posted chat message shows a Critical Success (detected via the
  // "outcome-critical-success" marker every degree-of-success chat card embeds),
  // award the group a Fate point per critical shown. Handled once, GM-side only,
  // since the Fate setting is world-scoped and GM-writable.
  Hooks.on('createChatMessage', async (message) => {
    if (!game.user?.isGM) return;
    const content = message?.content;
    if (!content || !content.includes('outcome-critical-success')) return;
    // NPCs (and Hazards) rolling their own critical successes shouldn't earn the party a
    // Fate point — only resolve the message's speaking actor and skip entirely when it's
    // confirmed to be one of those types. Left un-skipped (still awarding, matching the
    // prior behavior) when no actor can be resolved at all, e.g. an unlinked speaker.
    const speakingActor = message.speaker ? ChatMessage.getSpeakerActor(message.speaker) : null;
    if (speakingActor && ['npc', 'hazard'].includes(speakingActor.type)) return;
    const criticalCount = (content.match(/outcome-critical-success/g) || []).length;
    if (!criticalCount) return;
    const previousValue = Math.max(0, Number(game.settings.get('d100-system', 'fate')) || 0);
    const nextValue = previousValue + criticalCount;
    await game.settings.set('d100-system', 'fate', nextValue);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker(),
      content: buildStatusChatCard({
        icon: 'icons/magic/holy/prayer-hands-glowing-yellow.webp',
        title: 'Fate',
        bodyHtml: `<p>A Critical Success earned the group ${criticalCount} Fate point${criticalCount === 1 ? '' : 's'}! (${previousValue} → ${nextValue})</p>`
      })
    });
    renderFateTracker();
  });

  // ---------------------------------------------------------------------
  // Shared Trackers: GM-managed counters, visible to all or specific
  // players, optionally scoped to specific scenes.
  // ---------------------------------------------------------------------
  const getTrackers = () => {
    const raw = game.settings.get('d100-system', 'trackers');
    return Array.isArray(raw) ? raw : [];
  };

  const setTrackers = async (trackers) => game.settings.set('d100-system', 'trackers', trackers);

  const isTrackerVisibleOnCurrentScene = (tracker) => {
    if (tracker.sceneScope !== 'linked') return true;
    const sceneId = canvas?.scene?.id ?? null;
    return !!sceneId && Array.isArray(tracker.sceneIds) && tracker.sceneIds.includes(sceneId);
  };

  const canUserAdjustTracker = (tracker) => {
    if (game.user?.isGM) return true;
    return Array.isArray(tracker.allowedUserIds) && tracker.allowedUserIds.includes(game.user?.id);
  };

  const bindSceneAutocomplete = (root, sceneOptions) => {
    const chipContainer = root.querySelector('.tracker-edit-scene-chips');
    const searchInput = root.querySelector('.tracker-edit-scene-search');
    const suggestionsBox = root.querySelector('.tracker-edit-scene-suggestions');
    const addButton = root.querySelector('.tracker-edit-scene-add-button');
    if (!chipContainer || !searchInput || !suggestionsBox) return;

    const addChip = (scene) => {
      if (chipContainer.querySelector(`[data-scene-id="${scene.id}"]`)) return;
      chipContainer.insertAdjacentHTML('beforeend', `<span class="tracker-scene-chip" data-scene-id="${scene.id}">${scene.name}<button type="button" class="tracker-scene-chip-remove" data-scene-id="${scene.id}" aria-label="Remove ${scene.name}"><i class="fas fa-times"></i></button></span>`);
      chipContainer.querySelector(`[data-scene-id="${scene.id}"] .tracker-scene-chip-remove`)?.addEventListener('click', (event) => {
        event.currentTarget.closest('.tracker-scene-chip')?.remove();
      });
    };

    chipContainer.querySelectorAll('.tracker-scene-chip-remove').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.currentTarget.closest('.tracker-scene-chip')?.remove();
      });
    });

    const hideSuggestions = () => {
      suggestionsBox.innerHTML = '';
      suggestionsBox.classList.remove('open');
    };
    const selectScene = (scene) => {
      addChip(scene);
      searchInput.value = '';
      hideSuggestions();
      searchInput.focus();
    };
    const showSuggestions = () => {
      const typed = searchInput.value.trim().toLowerCase();
      const alreadyLinked = new Set([...chipContainer.querySelectorAll('.tracker-scene-chip')].map((chip) => chip.dataset.sceneId));
      const matches = sceneOptions
        .filter((scene) => !alreadyLinked.has(scene.id))
        .filter((scene) => !typed || scene.name.toLowerCase().includes(typed))
        .slice(0, 8);
      if (!matches.length) {
        hideSuggestions();
        return;
      }
      suggestionsBox.innerHTML = matches
        .map((scene) => `<div class="tracker-scene-suggestion" data-scene-id="${scene.id}">${scene.name}</div>`)
        .join('');
      suggestionsBox.classList.add('open');
      suggestionsBox.querySelectorAll('.tracker-scene-suggestion').forEach((suggestionElement) => {
        suggestionElement.addEventListener('mousedown', (event) => {
          event.preventDefault();
          const scene = sceneOptions.find((entry) => entry.id === suggestionElement.dataset.sceneId);
          if (scene) selectScene(scene);
        });
      });
    };
    const attemptAdd = () => {
      const firstMatch = suggestionsBox.querySelector('.tracker-scene-suggestion');
      if (firstMatch) {
        const scene = sceneOptions.find((entry) => entry.id === firstMatch.dataset.sceneId);
        if (scene) {
          selectScene(scene);
          return;
        }
      }
      const typedName = searchInput.value.trim();
      if (!typedName) return;
      const exactMatch = sceneOptions.find((entry) => entry.name.toLowerCase() === typedName.toLowerCase());
      if (exactMatch) {
        selectScene(exactMatch);
      } else {
        ui.notifications.warn(`No Scene named "${typedName}" found.`);
      }
    };

    searchInput.addEventListener('focus', showSuggestions);
    searchInput.addEventListener('input', showSuggestions);
    searchInput.addEventListener('blur', () => setTimeout(hideSuggestions, 100));
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        attemptAdd();
      } else if (event.key === 'Escape') {
        hideSuggestions();
      }
    });
    addButton?.addEventListener('click', attemptAdd);
  };

  const openTrackerSceneDialog = (trackerId) => {
    if (!game.user?.isGM) return;
    const tracker = getTrackers().find((entry) => entry.id === trackerId);
    if (!tracker) return;
    const sceneOptions = [...game.scenes ?? []];
    const chipsHtml = (Array.isArray(tracker.sceneIds) ? tracker.sceneIds : [])
      .map((sceneId) => sceneOptions.find((scene) => scene.id === sceneId))
      .filter(Boolean)
      .map((scene) => `<span class="tracker-scene-chip" data-scene-id="${scene.id}">${scene.name}<button type="button" class="tracker-scene-chip-remove" data-scene-id="${scene.id}" aria-label="Remove ${scene.name}"><i class="fas fa-times"></i></button></span>`)
      .join('');

    new Dialog({
      title: `Scene Linking: ${tracker.label || 'Tracker'}`,
      content: `
        <div class="d100-system">
          <div class="form-group">
            <label>Scene Scope</label>
            <select class="tracker-edit-scope">
              <option value="global" ${tracker.sceneScope !== 'linked' ? 'selected' : ''}>Visible on all Scenes</option>
              <option value="linked" ${tracker.sceneScope === 'linked' ? 'selected' : ''}>Linked to specific Scenes</option>
            </select>
          </div>
          <div class="form-group tracker-edit-scenes">
            <label>Linked Scenes</label>
            <div class="tracker-edit-scene-chips">${chipsHtml}</div>
            <div class="tracker-edit-scene-add">
              <div class="tracker-edit-scene-input-wrap">
                <input type="text" class="tracker-edit-scene-search" placeholder="Type a scene name…" autocomplete="off" />
                <div class="tracker-edit-scene-suggestions"></div>
              </div>
              <button type="button" class="tracker-edit-scene-add-button">Add</button>
            </div>
          </div>
        </div>
      `,
      buttons: {
        save: {
          label: 'Save',
          callback: async (dialogHtml) => {
            const root = dialogHtml?.[0] ?? dialogHtml;
            const currentTrackers = getTrackers();
            const target = currentTrackers.find((entry) => entry.id === trackerId);
            if (!target) return;
            target.sceneScope = root.querySelector('.tracker-edit-scope').value;
            target.sceneIds = [...root.querySelectorAll('.tracker-scene-chip')].map((chip) => chip.dataset.sceneId);
            await setTrackers(currentTrackers);
            renderTrackersPanel();
          }
        },
        cancel: { label: 'Cancel' }
      },
      default: 'save',
      render: (dialogHtml) => {
        const root = dialogHtml?.[0] ?? dialogHtml;
        bindSceneAutocomplete(root, sceneOptions);
      }
    }, { width: 420, classes: ['dialog', 'd100-system'] }).render(true);
  };

  const openTrackerPlayerDialog = (trackerId) => {
    if (!game.user?.isGM) return;
    const tracker = getTrackers().find((entry) => entry.id === trackerId);
    if (!tracker) return;
    const userOptions = [...game.users ?? []].filter((user) => !user.isGM);

    new Dialog({
      title: `Player Permissions: ${tracker.label || 'Tracker'}`,
      content: `
        <div class="d100-system">
          <div class="form-group tracker-edit-players">
            <label>Players who can adjust (GM can always)</label>
            <div class="tracker-edit-player-list">
              ${userOptions.map((user) => `
                <label><input type="checkbox" class="tracker-edit-player" value="${user.id}" ${Array.isArray(tracker.allowedUserIds) && tracker.allowedUserIds.includes(user.id) ? 'checked' : ''} /> ${user.name}</label>
              `).join('')}
            </div>
          </div>
        </div>
      `,
      buttons: {
        save: {
          label: 'Save',
          callback: async (dialogHtml) => {
            const root = dialogHtml?.[0] ?? dialogHtml;
            const currentTrackers = getTrackers();
            const target = currentTrackers.find((entry) => entry.id === trackerId);
            if (!target) return;
            target.allowedUserIds = [...root.querySelectorAll('.tracker-edit-player:checked')].map((element) => element.value);
            await setTrackers(currentTrackers);
            renderTrackersPanel();
          }
        },
        cancel: { label: 'Cancel' }
      },
      default: 'save'
    }, { width: 320, classes: ['dialog', 'd100-system'] }).render(true);
  };

  const openTrackerBoundsDialog = (trackerId) => {
    if (!game.user?.isGM) return;
    const tracker = getTrackers().find((entry) => entry.id === trackerId);
    if (!tracker) return;

    new Dialog({
      title: `Min / Max: ${tracker.label || 'Tracker'}`,
      content: `
        <div class="d100-system">
          <div class="form-group tracker-edit-bounds-dialog">
            <label>Min</label>
            <input type="number" class="tracker-edit-min" value="${tracker.min ?? ''}" placeholder="No minimum" />
          </div>
          <div class="form-group tracker-edit-bounds-dialog">
            <label>Max</label>
            <input type="number" class="tracker-edit-max" value="${tracker.max ?? ''}" placeholder="No maximum" />
          </div>
        </div>
      `,
      buttons: {
        save: {
          label: 'Save',
          callback: async (dialogHtml) => {
            const root = dialogHtml?.[0] ?? dialogHtml;
            const currentTrackers = getTrackers();
            const target = currentTrackers.find((entry) => entry.id === trackerId);
            if (!target) return;
            const minValue = root.querySelector('.tracker-edit-min').value;
            const maxValue = root.querySelector('.tracker-edit-max').value;
            target.min = minValue === '' ? null : Number(minValue);
            target.max = maxValue === '' ? null : Number(maxValue);
            if (target.min !== null && target.max !== null && target.min > target.max) {
              ui.notifications.warn('Min was greater than Max — swapped them.');
              [target.min, target.max] = [target.max, target.min];
            }
            await setTrackers(currentTrackers);
            renderTrackersPanel();
          }
        },
        cancel: { label: 'Cancel' }
      },
      default: 'save'
    }, { width: 280, classes: ['dialog', 'd100-system'] }).render(true);
  };

  const renderTrackersPanel = () => {
    const trackers = getTrackers();
    const visibleTrackers = trackers.filter((tracker) => isTrackerVisibleOnCurrentScene(tracker));
    const existingPanel = document.querySelector('#d100-trackers-panel');
    const isGM = !!game.user?.isGM;

    if (!visibleTrackers.length && !isGM) {
      existingPanel?.remove();
      return;
    }

    const savedPosition = game.settings.get('d100-system', 'trackersPanelPosition') ?? {};
    const rowsHtml = visibleTrackers.length
      ? visibleTrackers.map((tracker) => {
        const canAdjust = canUserAdjustTracker(tracker);
        const min = Number.isFinite(Number(tracker.min)) ? Number(tracker.min) : null;
        const max = Number.isFinite(Number(tracker.max)) ? Number(tracker.max) : null;
        const label = tracker.label || 'Tracker';
        const value = Number(tracker.value) || 0;
        const boundedRange = min !== null && max !== null && max > min;
        const percent = boundedRange ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : null;
        const barHtml = percent !== null
          ? `<div class="d100-tracker-bar" aria-label="${label} progress"><span style="width: ${percent}%"></span></div>`
          : '';
        return `
          <div class="d100-tracker-entry" data-tracker-id="${tracker.id}">
            <div class="d100-tracker-row" data-tracker-id="${tracker.id}">
              ${isGM
                ? `<input type="text" class="d100-tracker-label-input" value="${label.replace(/"/g, '&quot;')}" aria-label="Tracker label" />`
                : `<span class="d100-tracker-label">${label}</span>`}
              ${isGM ? `<button type="button" class="d100-tracker-scene-btn" title="Scene Linking" aria-label="Scene linking for ${label}"><i class="fas fa-map"></i></button>` : ''}
              ${isGM ? `<button type="button" class="d100-tracker-player-btn" title="Player Permissions" aria-label="Player permissions for ${label}"><i class="fas fa-user"></i></button>` : ''}
              ${isGM ? `<button type="button" class="d100-tracker-bounds-btn" title="Min / Max" aria-label="Min and max for ${label}"><i class="fas fa-ruler-horizontal"></i></button>` : ''}
              <button type="button" data-tracker-adjust="-1" ${canAdjust ? '' : 'disabled'} aria-label="Decrease ${label}">-</button>
              <input type="number" class="d100-tracker-value-input" value="${value}" ${min !== null ? `min="${min}"` : ''} ${max !== null ? `max="${max}"` : ''} ${canAdjust ? '' : 'disabled'} aria-label="${label} value" />
              <button type="button" data-tracker-adjust="1" ${canAdjust ? '' : 'disabled'} aria-label="Increase ${label}">+</button>
              ${isGM ? `<button type="button" class="d100-tracker-remove" aria-label="Remove ${label}"><i class="fas fa-times"></i></button>` : ''}
            </div>
            ${barHtml}
          </div>
        `;
      }).join('')
      : `<p class="d100-trackers-empty">No Trackers yet.${isGM ? ' Click Add to create one.' : ''}</p>`;

    const panelHtml = `
      <section id="d100-trackers-panel" class="d100-trackers-panel" aria-label="Trackers">
        <div class="d100-trackers-header">
          <strong class="d100-trackers-drag-handle" title="Drag to move Trackers panel">Trackers</strong>
        </div>
        <div class="d100-trackers-rows">${rowsHtml}</div>
        ${isGM ? '<button type="button" class="d100-trackers-add">Add</button>' : ''}
      </section>
    `;

    existingPanel?.remove();
    document.body.insertAdjacentHTML('beforeend', panelHtml);
    const panel = document.querySelector('#d100-trackers-panel');
    if (!panel) return;

    if (Number.isFinite(Number(savedPosition.left)) && Number.isFinite(Number(savedPosition.top))) {
      panel.style.left = `${Number(savedPosition.left)}px`;
      panel.style.top = `${Number(savedPosition.top)}px`;
      panel.style.right = 'auto';
    }

    const updateTrackerValue = async (trackerId, value) => {
      const currentTrackers = getTrackers();
      const tracker = currentTrackers.find((entry) => entry.id === trackerId);
      if (!tracker) return;
      const previousValue = Number(tracker.value) || 0;
      let nextValue = Number(value);
      if (!Number.isFinite(nextValue)) nextValue = previousValue;
      if (Number.isFinite(Number(tracker.min))) nextValue = Math.max(Number(tracker.min), nextValue);
      if (Number.isFinite(Number(tracker.max))) nextValue = Math.min(Number(tracker.max), nextValue);
      if (nextValue === previousValue) {
        renderTrackersPanel();
        return;
      }
      tracker.value = nextValue;
      await setTrackers(currentTrackers);
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker(),
        content: buildStatusChatCard({
          icon: 'icons/svg/upgrade.svg',
          title: tracker.label || 'Tracker',
          bodyHtml: `<p>Changed from <strong>${previousValue}</strong> to <strong>${nextValue}</strong>.</p>`
        })
      });
    };

    const renameTracker = async (trackerId, newLabel) => {
      const currentTrackers = getTrackers();
      const tracker = currentTrackers.find((entry) => entry.id === trackerId);
      if (!tracker) return;
      const trimmed = newLabel.trim() || 'Tracker';
      if (trimmed === tracker.label) return;
      tracker.label = trimmed;
      await setTrackers(currentTrackers);
      renderTrackersPanel();
    };

    const removeTracker = async (trackerId) => {
      const tracker = getTrackers().find((entry) => entry.id === trackerId);
      if (!tracker) return;
      if (!window.confirm(`Remove the "${tracker.label || 'Tracker'}" tracker? This cannot be undone.`)) return;
      const currentTrackers = getTrackers().filter((entry) => entry.id !== trackerId);
      await setTrackers(currentTrackers);
      renderTrackersPanel();
    };

    panel.querySelectorAll('.d100-tracker-row').forEach((row) => {
      const trackerId = row.dataset.trackerId;
      row.querySelectorAll('[data-tracker-adjust]').forEach((button) => {
        button.addEventListener('click', async () => {
          const currentValue = Number(row.querySelector('.d100-tracker-value-input').value) || 0;
          await updateTrackerValue(trackerId, currentValue + Number(button.dataset.trackerAdjust));
        });
      });
      row.querySelector('.d100-tracker-value-input').addEventListener('change', async (event) => {
        await updateTrackerValue(trackerId, event.currentTarget.value);
      });
      row.querySelector('.d100-tracker-label-input')?.addEventListener('change', async (event) => {
        await renameTracker(trackerId, event.currentTarget.value);
      });
      row.querySelector('.d100-tracker-scene-btn')?.addEventListener('click', () => openTrackerSceneDialog(trackerId));
      row.querySelector('.d100-tracker-player-btn')?.addEventListener('click', () => openTrackerPlayerDialog(trackerId));
      row.querySelector('.d100-tracker-bounds-btn')?.addEventListener('click', () => openTrackerBoundsDialog(trackerId));
      row.querySelector('.d100-tracker-remove')?.addEventListener('click', async () => {
        await removeTracker(trackerId);
      });
    });

    panel.querySelector('.d100-trackers-add')?.addEventListener('click', async () => {
      const currentTrackers = getTrackers();
      currentTrackers.push({
        id: foundry.utils.randomID(),
        label: 'New Tracker',
        value: 0,
        min: null,
        max: null,
        sceneScope: 'global',
        sceneIds: [],
        allowedUserIds: []
      });
      await setTrackers(currentTrackers);
      renderTrackersPanel();
    });

    const dragHandle = panel.querySelector('.d100-trackers-drag-handle');
    dragHandle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const initialRect = panel.getBoundingClientRect();
      const offsetX = event.clientX - initialRect.left;
      const offsetY = event.clientY - initialRect.top;

      const movePanel = (moveEvent) => {
        const maxLeft = Math.max(0, window.innerWidth - initialRect.width);
        const maxTop = Math.max(0, window.innerHeight - initialRect.height);
        const left = Math.min(maxLeft, Math.max(0, moveEvent.clientX - offsetX));
        const top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
        panel.style.right = 'auto';
      };
      const savePosition = async () => {
        document.removeEventListener('pointermove', movePanel);
        const rect = panel.getBoundingClientRect();
        await game.settings.set('d100-system', 'trackersPanelPosition', { left: Math.round(rect.left), top: Math.round(rect.top) });
      };

      document.addEventListener('pointermove', movePanel);
      document.addEventListener('pointerup', savePosition, { once: true });
    });
  };


  game.d100System.renderTrackersPanel = renderTrackersPanel;

  game.d100System.rollSkillMacro = async (actorId, skillKey) => {
    const actor = game.actors.get(actorId);
    if (!actor) {
      ui.notifications.warn('Actor not found for this skill macro.');
      return;
    }
    await actor.sheet?._onSkillRoll({ preventDefault: () => {}, currentTarget: { dataset: { skill: skillKey } } });
  };

  // Exposed for macros (e.g. a GM "call for a group Save/Check" tool) that need the
  // exact same core d100 resolution this system's own sheets use, rather than an
  // independent re-implementation that could quietly drift out of sync over time.
  // (attributeLabels itself is assigned further below, right after its own "const"
  // declaration — assigning it here would reference it before that line has run.)
  game.d100System.getDegreeInfo = getDegreeInfo;
  game.d100System.getCriticalSuccessThreshold = getCriticalSuccessThreshold;

  // Rolls a single Save (or an NPC-style attribute Check — attribute x10 + attribute) for
  // one actor using this system's exact TN formulas, without posting anything to chat —
  // the caller decides whether/how to display or aggregate the result. Returns null if
  // the actor can't be found. Note: a Player Character's own "Check" is a Skill Check
  // (a different formula entirely — see rollSkillCheck below), not this attribute-only
  // mode; mode: 'check' here matches D100ActorSheet#_onAttributeCheckRoll, which is only
  // ever used for NPCs.
  game.d100System.rollAttributeCheck = async (actorId, { attributeKey, mode = 'save', songs = 0, swords = 0 } = {}) => {
    const actor = game.actors.get(actorId);
    if (!actor) return null;
    const attributeValue = Number(actor.system?.attributes?.[attributeKey]) || 0;
    const songsValue = Math.max(0, Number(songs) || 0);
    const swordsValue = Math.max(0, Number(swords) || 0);
    const isCheck = mode === 'check';
    const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + (isCheck ? attributeValue : 0) + songsValue - swordsValue));
    const roll = await new Roll('1d100').evaluate();
    const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
    return { actor, attributeKey, mode, songs: songsValue, swords: swordsValue, attributeValue, targetNumber, roll, degreeInfo };
  };

  // Rolls a Player Character's Skill Check: TN = attribute x10 + skillValue + Songs -
  // Swords, matching D100ActorSheet#_onSkillRoll exactly. attributeKey should be one of
  // the attributes getAllowedAttributesForSkill(skillKey) permits for that skill.
  game.d100System.rollSkillCheck = async (actorId, { skillKey, attributeKey, songs = 0, swords = 0 } = {}) => {
    const actor = game.actors.get(actorId);
    if (!actor) return null;
    const attributeValue = Number(actor.system?.attributes?.[attributeKey]) || 0;
    const skillValue = Number(actor.system?.skills?.[skillKey]) || 0;
    const songsValue = Math.max(0, Number(songs) || 0);
    const swordsValue = Math.max(0, Number(swords) || 0);
    const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songsValue - swordsValue));
    const roll = await new Roll('1d100').evaluate();
    const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
    return { actor, skillKey, attributeKey, songs: songsValue, swords: swordsValue, attributeValue, skillValue, targetNumber, roll, degreeInfo };
  };

  CONFIG.Item.typeLabels = {
    ...CONFIG.Item.typeLabels,
    gear: 'Gear',
    weapon: 'Weapon',
    armor: 'Armor',
    talent: 'Talent',
    profession: 'Profession',
    race: 'Race',
    spell: 'Spell',
    trait: 'Traits',
    npcAction: 'NPC Actions'
  };

  const attributeLabels = {
    strength: 'Strength',
    toughness: 'Toughness',
    observation: 'Observation',
    reflex: 'Reflex',
    majesty: 'Majesty'
  };
  game.d100System.attributeLabels = attributeLabels;

  const languageOptions = [
    { key: 'common', label: 'Common' },
    { key: 'avian', label: 'Avian' },
    { key: 'draconic', label: 'Draconic' },
    { key: 'dwarvish', label: 'Dwarvish' },
    { key: 'elvish', label: 'Elvish' },
    { key: 'felidari', label: 'Felidari' },
    { key: 'giant', label: 'Giant' },
    { key: 'gnome', label: 'Gnome' },
    { key: 'orc', label: 'Orc' },
    { key: 'tortun', label: 'Tortun' },
    { key: 'celestial', label: 'Celestial' },
    { key: 'druidic', label: 'Druidic' },
    { key: 'nyxian', label: 'Nyxian' },
    { key: 'voidsong', label: 'Voidsong' },
    { key: 'glacior', label: 'Glacior' },
    { key: 'muhdra', label: 'Muhdra' },
    { key: 'vulkaric', label: 'Vulkaric' },
    { key: 'stratu', label: 'Stratu' },
    { key: 'primordial', label: 'Primordial' },
    { key: 'faelori', label: 'Faelori' }
  ];

  const skillLabels = {
    acrobatics: 'Acrobatics',
    alchemy: 'Alchemy',
    athletics: 'Athletics',
    crafting: 'Crafting',
    investigation: 'Investigation',
    knowledge: 'Knowledge',
    languages: 'Languages',
    luck: 'Luck',
    magecraft: 'Magecraft',
    medicine: 'Medicine',
    performance: 'Performance',
    sleight_of_hand: 'Sleight of Hand',
    speechcraft: 'Speechcraft',
    stealth: 'Stealth',
    survival: 'Survival',
    vehicles: 'Vehicles',
    heavy_weapons: 'Heavy Weapons',
    light_weapons: 'Light Weapons',
    magic_weapons: 'Magic Weapons',
    ranged_weapons: 'Ranged Weapons',
    special_weapons: 'Special Weapons',
    armor: 'Armor',
    evasion: 'Evasion',
    shields: 'Shields',
    cosmic_magic: 'Cosmic Magic',
    druidic_magic: 'Druidic Magic',
    elemental_magic: 'Elemental Magic',
    light_magic: 'Light Magic',
    shadow_magic: 'Shadow Magic'
  };
  game.d100System.skillLabels = skillLabels;
  // Magic skills only allow pairing with Observation or Majesty; every other skill allows
  // any of the 5 attributes — matching D100ActorSheet#_onSkillRoll's own restriction.
  game.d100System.magicSkillKeys = ['cosmic_magic', 'druidic_magic', 'elemental_magic', 'light_magic', 'shadow_magic'];
  game.d100System.getAllowedAttributesForSkill = (skillKey) => (
    game.d100System.magicSkillKeys.includes(skillKey)
      ? ['observation', 'majesty']
      : ['strength', 'toughness', 'observation', 'reflex', 'majesty']
  );

  const summaryAttributeOrder = ['strength', 'toughness', 'observation', 'reflex', 'majesty'];
  const resourceOptions = ['adrenaline', 'devotion', 'focus', 'mana'];
  // Level-indexed progression table (index 0 = level 1). Attribute Max is the per-attribute cap,
  // Attribute Budget is the total points allowed across all 5 attributes at that level (NPCs
  // only — characters always use a fixed max of 9 regardless of level): 15 at level 1, +1 per
  // level thereafter.
  const levelProgressionTable = [
    { attributeMax: 4, attributeBudget: 15, traitPoints: 3 },
    { attributeMax: 4, attributeBudget: 16, traitPoints: 3 },
    { attributeMax: 5, attributeBudget: 17, traitPoints: 4 },
    { attributeMax: 5, attributeBudget: 18, traitPoints: 4 },
    { attributeMax: 5, attributeBudget: 19, traitPoints: 5 },
    { attributeMax: 5, attributeBudget: 20, traitPoints: 5 },
    { attributeMax: 6, attributeBudget: 21, traitPoints: 6 },
    { attributeMax: 6, attributeBudget: 22, traitPoints: 6 },
    { attributeMax: 6, attributeBudget: 23, traitPoints: 7 },
    { attributeMax: 6, attributeBudget: 24, traitPoints: 7 },
    { attributeMax: 7, attributeBudget: 25, traitPoints: 8 },
    { attributeMax: 7, attributeBudget: 26, traitPoints: 8 },
    { attributeMax: 7, attributeBudget: 27, traitPoints: 9 },
    { attributeMax: 8, attributeBudget: 28, traitPoints: 9 },
    { attributeMax: 8, attributeBudget: 29, traitPoints: 10 },
    { attributeMax: 8, attributeBudget: 30, traitPoints: 10 },
    { attributeMax: 9, attributeBudget: 31, traitPoints: 11 },
    { attributeMax: 9, attributeBudget: 32, traitPoints: 11 },
    { attributeMax: 9, attributeBudget: 33, traitPoints: 12 },
    { attributeMax: 9, attributeBudget: 34, traitPoints: 12 }
  ];
  const getLevelProgression = (level) => {
    const clampedLevel = Math.min(levelProgressionTable.length, Math.max(1, Math.floor(Number(level) || 1)));
    return levelProgressionTable[clampedLevel - 1];
  };
  const npcRoleOptions = [
    { value: 'minion', label: 'Minion' },
    { value: 'ambusher', label: 'Ambusher' },
    { value: 'brute', label: 'Brute' },
    { value: 'caster', label: 'Caster' },
    { value: 'controller', label: 'Controller' },
    { value: 'commander', label: 'Commander' },
    { value: 'soldier', label: 'Soldier' }
  ];
  const categoryTraitBucketDefs = [
    { key: 'general', field: 'generalTraits', label: 'General Traits', level: 0 },
    { key: 'level5', field: 'level5Traits', label: 'Level 5 Traits', level: 5 },
    { key: 'level9', field: 'level9Traits', label: 'Level 9 Traits', level: 9 },
    { key: 'level13', field: 'level13Traits', label: 'Level 13 Traits', level: 13 },
    { key: 'level17', field: 'level17Traits', label: 'Level 17 Traits', level: 17 }
  ];
  const actionTypeOptions = [
    { value: 'major', label: 'Major Action' },
    { value: 'quick', label: 'Quick Action' },
    { value: 'free', label: 'Free Action' },
    { value: 'reaction', label: 'Reaction' }
  ];
  // Specializations live on the Profession item as an id-keyed map so they can be added/removed
  // freely: system.specializations.<id> = { name, sort, features: { <featureId>: { level, title, text, ... } } }
  const SPECIALIZATION_UNLOCK_LEVEL = 11;
  const normalizeSpecializationFeature = (id, raw = {}) => ({
    id,
    level: Math.max(1, Math.min(20, Math.floor(Number(raw?.level) || SPECIALIZATION_UNLOCK_LEVEL))),
    title: String(raw?.title ?? '').trim(),
    text: String(raw?.text ?? '').trim(),
    actionType: raw?.actionType ?? 'major',
    resourceGain: Number(raw?.resourceGain ?? raw?.gain ?? 0) || 0,
    resourceLoss: Number(raw?.resourceLoss ?? raw?.loss ?? 0) || 0,
    areaOfEffect: !!raw?.areaOfEffect,
    areaColor: raw?.areaColor ?? '#6366f1',
    areaSize: Number(raw?.areaSize) || 1,
    areaShape: raw?.areaShape ?? 'rect',
    areaRayLength: Number(raw?.areaRayLength) || 1,
    areaRayWidth: Number(raw?.areaRayWidth) || 1
  });
  const getSpecializationList = (map) => Object.entries(map ?? {})
    .filter(([, value]) => value && typeof value === 'object')
    .map(([id, value]) => ({
      id,
      name: String(value.name ?? '').trim(),
      sort: Number(value.sort) || 0,
      features: Object.entries(value.features ?? {})
        .filter(([, feature]) => feature && typeof feature === 'object')
        .map(([featureId, feature]) => normalizeSpecializationFeature(featureId, feature))
        .sort((a, b) => a.level - b.level || a.id.localeCompare(b.id))
    }))
    .sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));

  const getActionTypeLabel = (value) => actionTypeOptions.find((option) => option.value === value)?.label ?? 'Major Action';
  const parseDiceExpression = (value) => {
    const raw = String(value ?? '').trim();
    if (!raw) return '1d6';
    // A leading die count is optional in common dice shorthand ("d8" means "1d8"), on
    // both the first term and any +/- terms after it (e.g. "d8+d4" or "2d6+d4").
    const cleaned = raw.replace(/\s+/g, '').replace(/(^|[+-])d(\d+)/gi, '$11d$2');
    if (/^\d+d\d+([+-]\d+d\d+|[+-]\d+)*$/i.test(cleaned)) return cleaned.toLowerCase();
    if (/^\d+$/.test(cleaned)) return cleaned;
    const numericValue = Number(raw) || 1;
    return `${Math.max(1, numericValue)}d6`;
  };
  const buildEmpoweredDiceExpression = (baseValue, empowermentDiceValue, empowermentUses, skillValue = 0) => {
    const baseExpression = String(baseValue ?? '').trim();
    if (!baseExpression) return null;
    const empoweredCount = Math.max(0, Number(empowermentUses) || 0);
    const extraExpression = String(empowermentDiceValue ?? '').trim();
    const skillBonus = Number(skillValue) || 0;

    let expression = baseExpression;
    if (empoweredCount > 0 && extraExpression) {
      const diceMatch = /^(\d+)d(\d+)$/i.exec(extraExpression);
      const empowermentExpression = diceMatch
        ? `${Number(diceMatch[1]) * empoweredCount}d${diceMatch[2]}`
        : Array.from({ length: empoweredCount }, () => extraExpression).join(' + ');
      expression += ` + ${empowermentExpression}`;
    }
    if (skillBonus > 0) {
      expression += ` + ${skillBonus}`;
    }
    return expression;
  };
  const areaTemplateButton = (color = '#6366f1', size = 1, shape = '', configured = false, rayLength = 1, rayWidth = 1) => `<button type="button" class="d100-place-area-template" data-d100-area-template data-area-color="${color}" data-area-size="${size}" data-area-shape="${shape}" data-area-configured="${configured}" data-area-ray-length="${rayLength}" data-area-ray-width="${rayWidth}"><i class="fas fa-draw-polygon"></i> Place Area</button>`;
  const configuredAreaButton = (source) => source?.areaOfEffect
    ? `<p>${areaTemplateButton(source.areaColor, source.areaSize, source.areaShape, true, source.areaRayLength, source.areaRayWidth)}</p>`
    : '';
  const getRadiusShapes = (tokenDocument, radiusSquares, gridSize, position = {}) => {
    const radius = Math.max(1, Number(radiusSquares) || 1) * gridSize;
    const tokenX = Number(position.x ?? tokenDocument.x) || 0;
    const tokenY = Number(position.y ?? tokenDocument.y) || 0;
    const tokenWidth = (Number(position.width ?? tokenDocument.width) || 1) * gridSize;
    const tokenHeight = (Number(position.height ?? tokenDocument.height) || 1) * gridSize;
    const left = tokenX - radius;
    const top = tokenY - radius;

    return [
      { type: 'rectangle', x: left, y: top, width: tokenWidth + (radius * 2), height: radius, rotation: 0, anchorX: 0, anchorY: 0 },
      { type: 'rectangle', x: left, y: tokenY + tokenHeight, width: tokenWidth + (radius * 2), height: radius, rotation: 0, anchorX: 0, anchorY: 0 },
      { type: 'rectangle', x: left, y: tokenY, width: radius, height: tokenHeight, rotation: 0, anchorX: 0, anchorY: 0 },
      { type: 'rectangle', x: tokenX + tokenWidth, y: tokenY, width: radius, height: tokenHeight, rotation: 0, anchorX: 0, anchorY: 0 }
    ];
  };

  async function placeAreaTemplate(defaults = {}) {
    if (!canvas?.scene) {
      ui.notifications.warn('Open an active scene before placing an area template.');
      return;
    }

    const defaultColor = /^#[0-9a-f]{6}$/i.test(String(defaults.color ?? '')) ? defaults.color : '#6366f1';
    const defaultSize = Math.max(1, Number(defaults.size) || 1);
    const defaultRayLength = Math.max(1, Number(defaults.rayLength) || defaultSize);
    const defaultRayWidth = Math.max(1, Number(defaults.rayWidth) || 1);
    const configuredShape = ['cone', 'rect', 'ray', 'radius'].includes(defaults.shape) ? defaults.shape : null;

    const options = configuredShape
      ? { shape: configuredShape, color: defaultColor, distance: defaultSize, length: defaultRayLength, width: defaultRayWidth }
      : await new Promise((resolve) => {
      new Dialog({
        title: 'Place Area Template',
        content: `<div class="d100-system"><form><div class="form-group"><label>Shape</label><select name="shape"><option value="cone">Cone</option><option value="rect">Circle / Cube</option><option value="ray">Ray</option><option value="radius">Radius</option></select></div><div class="form-group"><label>Color</label><input type="color" name="color" value="${defaultColor}" /></div><div class="form-group" data-area-size><label>Size in Squares</label><input type="number" name="distance" value="${defaultSize}" min="1" step="1" /></div><div class="form-group" data-ray-length hidden><label>Length in Squares</label><input type="number" name="length" value="${defaultSize}" min="1" step="1" /></div><div class="form-group" data-ray-width hidden><label>Width in Squares</label><input type="number" name="width" value="1" min="1" step="1" /></div></form></div>`,
        buttons: { place: { label: 'Place Template', callback: (html) => resolve(new foundry.applications.ux.FormDataExtended(html[0].querySelector('form')).object) } },
        default: 'place',
        close: () => resolve(null),
        render: (html) => {
          const form = html[0].querySelector('form');
          const shapeSelect = form.elements.shape;
          const toggleRayInputs = () => {
            const isRay = shapeSelect.value === 'ray';
            form.querySelector('[data-area-size]').hidden = isRay;
            form.querySelector('[data-ray-length]').hidden = !isRay;
            form.querySelector('[data-ray-width]').hidden = !isRay;
          };
          shapeSelect.addEventListener('change', toggleRayInputs);
          toggleRayInputs();
        }
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });
    if (!options) return;

    const distance = Math.max(1, Number(options.shape === 'ray' ? options.length : options.distance) || 1) * canvas.grid.size;
    const rayWidth = Math.max(1, Number(options.width) || 1) * canvas.grid.size;
    const shapeType = options.shape === 'rect' ? 'rectangle' : options.shape === 'ray' ? 'line' : options.shape;
    const areaColor = Number.parseInt(String(options.color ?? '#6366f1').replace('#', ''), 16);

    if (options.shape === 'radius') {
      const token = canvas.tokens.controlled[0];
      if (!token) {
        ui.notifications.warn('Select a token before placing a Radius area.');
        return;
      }

      const radiusSquares = Math.max(1, Number(options.distance) || 1);
      await CONFIG.Region.documentClass.create({
        name: `${token.name} Radius`,
        color: options.color,
        visibility: CONST.REGION_VISIBILITY.ALWAYS,
        flags: {
          'd100-system': {
            radiusTokenId: token.id,
            radiusSquares
          }
        },
        shapes: getRadiusShapes(token.document, radiusSquares, canvas.grid.size)
      }, { parent: canvas.scene });
      return;
    }

    const preview = new PIXI.Graphics();
    canvas.interface.addChild(preview);
    let currentPoint = canvas.mousePosition ?? { x: canvas.dimensions.width / 2, y: canvas.dimensions.height / 2 };
    let rotation = 0;
    const canvasView = canvas.app.view;

    const snapToGrid = (point) => canvas.grid.getSnappedPoint?.(point, {
      mode: CONST.GRID_SNAPPING_MODES.VERTEX,
      resolution: 1
    }) ?? {
      x: Math.round(point.x / canvas.grid.size) * canvas.grid.size,
      y: Math.round(point.y / canvas.grid.size) * canvas.grid.size
    };
    const getScenePoint = (event) => snapToGrid(canvas.canvasCoordinatesFromClient({ x: event.clientX, y: event.clientY }));
    const rotatePoint = (point, origin) => {
      const radians = rotation * (Math.PI / 180);
      const offsetX = point.x - origin.x;
      const offsetY = point.y - origin.y;
      return {
        x: origin.x + (offsetX * Math.cos(radians)) - (offsetY * Math.sin(radians)),
        y: origin.y + (offsetX * Math.sin(radians)) + (offsetY * Math.cos(radians))
      };
    };
    const getRayCenterlinePoint = (point) => {
      const radians = rotation * (Math.PI / 180);
      return {
        x: point.x - (Math.sin(radians) * rayWidth / 2),
        y: point.y + (Math.cos(radians) * rayWidth / 2)
      };
    };
    const getConeOriginPoint = (point) => {
      const snappedRotation = (Math.round(rotation / 90) * 90) % 360;
      const radians = snappedRotation * (Math.PI / 180);
      const halfGrid = canvas.grid.size / 2;
      return {
        x: point.x + (Math.abs(Math.sin(radians)) * halfGrid),
        y: point.y + (Math.abs(Math.cos(radians)) * halfGrid)
      };
    };
    const drawPolygon = (points) => {
      preview.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((point) => preview.lineTo(point.x, point.y));
      preview.closePath();
    };
    const drawPreview = (point) => {
      preview.clear();
      preview.lineStyle({ width: 3, color: areaColor, alpha: 0.95 });
      preview.beginFill(areaColor, 0.2);
      if (shapeType === 'cone') {
        const coneOrigin = getConeOriginPoint(point);
        const halfAngle = (53 / 2) * (Math.PI / 180);
        const coneWidth = Math.sin(halfAngle) * distance;
        drawPolygon([
          coneOrigin,
          rotatePoint({ x: coneOrigin.x + distance, y: coneOrigin.y - coneWidth }, coneOrigin),
          rotatePoint({ x: coneOrigin.x + distance, y: coneOrigin.y + coneWidth }, coneOrigin)
        ]);
      } else if (shapeType === 'line') {
        const rayPoint = getRayCenterlinePoint(point);
        drawPolygon([
          rotatePoint({ x: rayPoint.x, y: rayPoint.y - (rayWidth / 2) }, rayPoint),
          rotatePoint({ x: rayPoint.x + distance, y: rayPoint.y - (rayWidth / 2) }, rayPoint),
          rotatePoint({ x: rayPoint.x + distance, y: rayPoint.y + (rayWidth / 2) }, rayPoint),
          rotatePoint({ x: rayPoint.x, y: rayPoint.y + (rayWidth / 2) }, rayPoint)
        ]);
      } else {
        drawPolygon([
          rotatePoint({ x: point.x, y: point.y }, point),
          rotatePoint({ x: point.x + distance, y: point.y }, point),
          rotatePoint({ x: point.x + distance, y: point.y + distance }, point),
          rotatePoint({ x: point.x, y: point.y + distance }, point)
        ]);
      }
      preview.endFill();
    };
    const removePreview = () => {
      canvasView.removeEventListener('pointermove', onPointerMove, true);
      canvasView.removeEventListener('pointerdown', onPointerDown, true);
      canvasView.removeEventListener('wheel', onWheel, true);
      window.removeEventListener('keydown', onKeyDown);
      preview.destroy();
    };
    const onPointerMove = (event) => {
      currentPoint = getScenePoint(event);
      drawPreview(currentPoint);
    };
    const onWheel = (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      rotation = (rotation + (event.deltaY > 0 ? 15 : -15) + 360) % 360;
      drawPreview(currentPoint);
    };
    const onPointerDown = async (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const point = getScenePoint(event);
      removePreview();
      const rayPoint = getRayCenterlinePoint(point);
      const coneOrigin = getConeOriginPoint(point);
      const coneHalfWidth = Math.sin((53 / 2) * (Math.PI / 180)) * distance;
      const rotationRadians = rotation * (Math.PI / 180);
      const shape = shapeType === 'cone'
          ? {
              type: 'polygon',
              points: [
                coneOrigin.x,
                coneOrigin.y,
                coneOrigin.x + (distance * Math.cos(rotationRadians)) + (coneHalfWidth * Math.sin(rotationRadians)),
                coneOrigin.y + (distance * Math.sin(rotationRadians)) - (coneHalfWidth * Math.cos(rotationRadians)),
                coneOrigin.x + (distance * Math.cos(rotationRadians)) - (coneHalfWidth * Math.sin(rotationRadians)),
                coneOrigin.y + (distance * Math.sin(rotationRadians)) + (coneHalfWidth * Math.cos(rotationRadians)),
                coneOrigin.x,
                coneOrigin.y
              ]
            }
          : shapeType === 'line'
            ? { type: 'line', x: rayPoint.x, y: rayPoint.y, length: distance, width: rayWidth, rotation }
            : { type: 'rectangle', x: point.x, y: point.y, width: distance, height: distance, rotation, anchorX: 0, anchorY: 0 };
      await CONFIG.Region.documentClass.create({
        name: 'Area of Effect',
        color: options.color,
        visibility: CONST.REGION_VISIBILITY.ALWAYS,
        shapes: [shape]
      }, { parent: canvas.scene });
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') removePreview();
    };

    drawPreview(currentPoint);
    canvasView.addEventListener('pointermove', onPointerMove, true);
    canvasView.addEventListener('pointerdown', onPointerDown, true);
    canvasView.addEventListener('wheel', onWheel, true);
    window.addEventListener('keydown', onKeyDown);
    ui.notifications.info('Move the cursor to place the area. Use Ctrl + mouse wheel to rotate. Left-click to place or Escape to cancel.');
  }
  function getRollingActorsForRequest() {
    const ownedTargets = [...(game.user?.targets ?? [])].map((token) => token.actor).filter((actor) => actor?.isOwner);
    if (ownedTargets.length) return ownedTargets;
    if (game.user?.character) return [game.user.character];
    return [];
  }

  // Resolves a data-inline-* attribute value at click time for plain-integer contexts
  // (condition stacks, move distance, save/check TN): a literal number, "prompt" (ask
  // for the final value directly), or "promptMultiply:BASE" (ask for a multiplier and
  // scale BASE by it). Returns null if the user cancels a prompt.
  async function resolveClickTimeValue(rawDataValue, promptTitle, defaultValue = 1) {
    if (rawDataValue === 'prompt') {
      return await promptForNumber(promptTitle, 'Amount', defaultValue);
    }
    if (typeof rawDataValue === 'string' && rawDataValue.startsWith('promptMultiply:')) {
      const base = Number(rawDataValue.slice('promptMultiply:'.length)) || 1;
      const multiplier = await promptForNumber(promptTitle, 'Multiplier', 1);
      if (!multiplier) return null;
      return Math.max(1, Math.round(base * multiplier));
    }
    return Math.max(1, Math.floor(Number(rawDataValue) || defaultValue));
  }

  async function promptForNumber(title, label, defaultValue = 1) {
    return new Promise((resolve) => {
      new Dialog({
        title,
        content: `
          <div class="d100-system">
            <form>
              <div class="form-group">
                <label>${label}</label>
                <input type="number" name="value" value="${defaultValue}" min="1" autofocus />
              </div>
            </form>
          </div>
        `,
        buttons: {
          confirm: {
            label: 'Confirm',
            callback: (html) => {
              const input = html[0].querySelector('input[name="value"]');
              const value = Math.max(1, Math.floor(Number(input?.value) || defaultValue));
              resolve(value);
            }
          }
        },
        default: 'confirm',
        close: () => resolve(null)
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });
  }

  async function pickForcedMovementSquare(targetToken, reachSquares) {
    return new Promise((resolve) => {
      const gridSize = canvas.grid.size;
      const distancePerSquare = canvas.scene?.grid?.distance || canvas.dimensions?.distance || 1;
      const footprintWidth = targetToken.document.width * gridSize;
      const footprintHeight = targetToken.document.height * gridSize;
      const originCol = Math.round(targetToken.document.x / gridSize);
      const originRow = Math.round(targetToken.document.y / gridSize);
      const startElevation = Number(targetToken.document.elevation) || 0;

      const highlight = new PIXI.Graphics();
      canvas.interface.addChild(highlight);
      const elevationLabel = new PIXI.Text('', {
        fontFamily: 'Signika, sans-serif',
        fontSize: 20,
        fontWeight: 'bold',
        fill: 0xffffff,
        stroke: 0x000000,
        strokeThickness: 4
      });
      elevationLabel.anchor.set(0.5, 1);
      canvas.interface.addChild(elevationLabel);
      const canvasView = canvas.app.view;

      let elevationSquares = 0;
      let validSquares = [];
      let hoveredSquare = null;

      const findSquareAtPoint = (point) => validSquares.find((square) => point.x >= square.x && point.x < square.x + footprintWidth && point.y >= square.y && point.y < square.y + footprintHeight) ?? null;

      const rebuildValidSquares = () => {
        const remainingReach = Math.max(0, reachSquares - Math.abs(elevationSquares));
        validSquares = [];
        for (let rowOffset = -remainingReach; rowOffset <= remainingReach; rowOffset++) {
          for (let colOffset = -remainingReach; colOffset <= remainingReach; colOffset++) {
            const x = (originCol + colOffset) * gridSize;
            const y = (originRow + rowOffset) * gridSize;
            if (x < 0 || y < 0 || x + footprintWidth > canvas.dimensions.width || y + footprintHeight > canvas.dimensions.height) continue;
            validSquares.push({ x, y });
          }
        }
        hoveredSquare = null;
      };

      const draw = () => {
        highlight.clear();
        for (const square of validSquares) {
          const isHovered = square === hoveredSquare;
          highlight.lineStyle({ width: 2, color: 0x22c55e, alpha: 0.9 });
          highlight.beginFill(0x22c55e, isHovered ? 0.45 : 0.18);
          highlight.drawRect(square.x, square.y, footprintWidth, footprintHeight);
          highlight.endFill();
        }
        const currentElevation = startElevation + elevationSquares * distancePerSquare;
        const deltaLabel = elevationSquares === 0 ? '' : ` (${elevationSquares > 0 ? '+' : ''}${elevationSquares} sq)`;
        elevationLabel.text = `Elevation: ${currentElevation}${deltaLabel}`;
        const labelCenter = targetToken.center;
        elevationLabel.position.set(labelCenter.x, targetToken.y - 8);
      };

      const cleanup = () => {
        canvasView.removeEventListener('pointermove', onPointerMove, true);
        canvasView.removeEventListener('pointerdown', onPointerDown, true);
        canvasView.removeEventListener('wheel', onWheel, true);
        window.removeEventListener('keydown', onKeyDown);
        highlight.destroy();
        elevationLabel.destroy();
      };

      const onPointerMove = (event) => {
        const point = canvas.canvasCoordinatesFromClient({ x: event.clientX, y: event.clientY });
        const square = findSquareAtPoint(point);
        if (square !== hoveredSquare) {
          hoveredSquare = square;
          draw();
        }
      };

      const onWheel = (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const next = elevationSquares + (event.deltaY < 0 ? 1 : -1);
        if (Math.abs(next) > reachSquares) return;
        elevationSquares = next;
        rebuildValidSquares();
        draw();
      };

      const onPointerDown = (event) => {
        if (event.button !== 0) return;
        const point = canvas.canvasCoordinatesFromClient({ x: event.clientX, y: event.clientY });
        const square = findSquareAtPoint(point);
        if (!square) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        cleanup();
        resolve({ x: square.x, y: square.y, elevationDelta: elevationSquares * distancePerSquare });
      };

      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          cleanup();
          resolve(null);
        }
      };

      rebuildValidSquares();
      draw();
      canvasView.addEventListener('pointermove', onPointerMove, true);
      canvasView.addEventListener('pointerdown', onPointerDown, true);
      canvasView.addEventListener('wheel', onWheel, true);
      window.addEventListener('keydown', onKeyDown);
      ui.notifications.info(`Click a highlighted square to move ${targetToken.name}. Scroll to raise/lower elevation. Escape to skip.`);
    });
  }

  // Shows a token-sized preview following the mouse and resolves with the clicked
  // position (snapped to grid), or null if Escape is pressed to skip this actor.
  async function pickTokenPlacementPoint(actor) {
    return new Promise((resolve) => {
      const gridSize = canvas.grid.size;
      const prototypeToken = actor.prototypeToken ?? {};
      const tokenWidth = Math.max(1, Number(prototypeToken.width) || 1) * gridSize;
      const tokenHeight = Math.max(1, Number(prototypeToken.height) || 1) * gridSize;

      const preview = new PIXI.Graphics();
      canvas.interface.addChild(preview);
      const label = new PIXI.Text(actor.name, {
        fontFamily: 'Signika, sans-serif',
        fontSize: 16,
        fontWeight: 'bold',
        fill: 0xffffff,
        stroke: 0x000000,
        strokeThickness: 4
      });
      label.anchor.set(0.5, 1);
      canvas.interface.addChild(label);
      const canvasView = canvas.app.view;

      const snapPoint = (point) => canvas.grid.getSnappedPoint?.(point, {
        mode: CONST.GRID_SNAPPING_MODES.TOP_LEFT_CORNER ?? CONST.GRID_SNAPPING_MODES.VERTEX,
        resolution: 1
      }) ?? {
        x: Math.round(point.x / gridSize) * gridSize,
        y: Math.round(point.y / gridSize) * gridSize
      };

      let currentPoint = snapPoint(canvas.mousePosition ?? { x: canvas.dimensions.width / 2, y: canvas.dimensions.height / 2 });

      const draw = () => {
        preview.clear();
        preview.lineStyle({ width: 2, color: 0x22c55e, alpha: 0.9 });
        preview.beginFill(0x22c55e, 0.28);
        preview.drawRect(currentPoint.x, currentPoint.y, tokenWidth, tokenHeight);
        preview.endFill();
        label.position.set(currentPoint.x + tokenWidth / 2, currentPoint.y - 4);
      };
      draw();

      const cleanup = () => {
        canvasView.removeEventListener('pointermove', onPointerMove, true);
        canvasView.removeEventListener('pointerdown', onPointerDown, true);
        window.removeEventListener('keydown', onKeyDown);
        preview.destroy();
        label.destroy();
      };

      const onPointerMove = (event) => {
        const rawPoint = canvas.canvasCoordinatesFromClient({ x: event.clientX, y: event.clientY });
        currentPoint = snapPoint(rawPoint);
        draw();
      };

      const onPointerDown = (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        cleanup();
        resolve({ x: currentPoint.x, y: currentPoint.y });
      };

      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          cleanup();
          resolve(null);
        }
      };

      canvasView.addEventListener('pointermove', onPointerMove, true);
      canvasView.addEventListener('pointerdown', onPointerDown, true);
      window.addEventListener('keydown', onKeyDown);
    });
  }

  // Walks through a list of actors one at a time, letting the GM click a position on the
  // canvas for each (Escape skips that one and moves to the next) rather than requiring
  // each to be dragged from the Actors directory individually.
  async function placeGroupMembersOnScene(members) {
    if (!canvas?.scene) {
      ui.notifications.warn('Open an active scene before placing tokens.');
      return;
    }
    for (const actor of members) {
      ui.notifications.info(`Click on the canvas to place ${actor.name}'s token. Escape to skip.`);
      const point = await pickTokenPlacementPoint(actor);
      if (!point) continue;
      const tokenData = await actor.getTokenDocument({ x: point.x, y: point.y });
      await canvas.scene.createEmbeddedDocuments('Token', [tokenData]);
    }
    ui.notifications.info('Finished placing group members.');
  }

  const isWeaponItem = (item) => {
    if (!item) return false;
    if (item.type === 'weapon') return true;
    return item.type === 'gear' && String(item.system?.category ?? '').trim() === 'weapon';
  };
  // Currency helpers: 100 copper = 1 silver, 100 silver = 1 gold (so 1 gold = 10,000
  // copper). A flat "total copper" value is used internally for comparisons/math, then
  // broken back down into gold/silver/copper for display.
  const currencyToCopper = (currency) => (Number(currency?.gold) || 0) * 10000 + (Number(currency?.silver) || 0) * 100 + (Number(currency?.copper) || 0);
  const copperToCurrency = (totalCopper) => {
    const safeCopper = Math.max(0, Math.round(totalCopper));
    return {
      gold: Math.floor(safeCopper / 10000),
      silver: Math.floor((safeCopper % 10000) / 100),
      copper: safeCopper % 100
    };
  };
  // Break Points cap out at 5 + 5 per item tier; once an item reaches that max it's
  // Broken — can't be used, and stops offering any of its passive benefits.
  const isItemBroken = (item) => {
    if (!item) return false;
    const tier = Math.max(0, Number(item.system?.tier) || 0);
    const maxBreakPoints = 5 + 5 * tier;
    const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
    return breakPoints >= maxBreakPoints;
  };
  const getEquippedArmorDefense = (actor) => [...(actor?.items ?? [])]
    .filter((item) => (item.type === 'gear' && String(item.system?.category ?? '').trim() === 'armor' || item.type === 'armor' && item.system?.armorType === 'armor') && item.system?.equipped !== false && !isItemBroken(item))
    .reduce((total, item) => total + (Number(item.system?.defense) || 0), 0);
  const getActiveShieldDefense = (actor) => {
    const shieldId = actor?.flags?.['d100-system']?.activeShieldId;
    const shield = shieldId ? actor.items.get(shieldId) : null;
    const isShield = shield?.type === 'gear' && String(shield.system?.category ?? '').trim() === 'shield'
      || shield?.type === 'armor' && shield.system?.armorType === 'shield';
    if (!shield || !isShield || shield.system?.equipped === false || isItemBroken(shield)) return 0;
    return Number(shield.system?.defense) || 0;
  };
  const getMaxSpellTier = (skillValue) => {
    const points = Math.max(0, Math.min(9, Number(skillValue) || 0));
    if (points >= 9) return 3;
    if (points >= 6) return 2;
    if (points >= 3) return 1;
    return 0;
  };
  const getEffectTypeLabel = (effect) => {
    if (effect.transfer) return 'Equipped';
    if (effect.statuses?.size || effect.statuses?.length) return 'Condition';
    const duration = effect.duration ?? {};
    if (duration.rounds || duration.turns || duration.seconds || duration.startRound || duration.startTime) return 'Temporary';
    return 'Passive';
  };
  const getItemEffects = (item) => [...(item?.effects ?? [])];
  const getWeaponDamageBonuses = (item) => {
    const bonuses = { ...(item?._source?.system?.damageBonuses ?? item?.system?.damageBonuses ?? {}) };

    // Reading change.type/CONST.ACTIVE_EFFECT_CHANGE_TYPES (the modern, string-based
    // API since v14) when available, falling back to the deprecated numeric change.mode/
    // CONST.ACTIVE_EFFECT_MODES otherwise, since that fallback path can't be fully
    // verified without live testing against this exact Foundry version.
    const changeTypes = CONST.ACTIVE_EFFECT_CHANGE_TYPES;
    getItemEffects(item)
      .filter((effect) => !effect.disabled)
      .flatMap((effect) => effect.changes ?? [])
      .forEach((change) => {
        const match = /^system\.damageBonuses\.([a-z_]+)$/.exec(String(change.key ?? ''));
        if (!match) return;

        const type = match[1];
        const value = Number(change.value) || 0;
        const changeMode = changeTypes ? change.type : change.mode;
        const isOverride = changeTypes ? changeMode === changeTypes.OVERRIDE : changeMode === CONST.ACTIVE_EFFECT_MODES.OVERRIDE;
        const isMultiply = changeTypes ? changeMode === changeTypes.MULTIPLY : changeMode === CONST.ACTIVE_EFFECT_MODES.MULTIPLY;
        if (isOverride) {
          bonuses[type] = value;
        } else if (isMultiply) {
          bonuses[type] = (Number(bonuses[type]) || 0) * value;
        } else {
          bonuses[type] = (Number(bonuses[type]) || 0) + value;
        }
      });

    return bonuses;
  };
  const itemEffectsChatContent = (item, actor) => {
    const effects = getItemEffects(item);
    if (!effects.length) return '';
    const effectNames = effects.map((effect) => `<li>${effect.name}</li>`).join('');
    return `<section class="d100-chat-effects"><strong>Active Effects</strong><ul>${effectNames}</ul><button type="button" data-apply-item-effects data-actor-id="${actor.id}" data-item-id="${item.id}">Apply Effects to Selected Tokens</button></section>`;
  };
  // Parses inline syntax inside description/feature text so it can trigger
  // rolls or effects when shown in a chat card:
  //   [[damage:FORMULA]]          e.g. [[damage:2d6]]
  //   [[damage:FORMULA:TYPE]]     e.g. [[damage:2d6:fire]]
  //   [[heal:FORMULA]]            e.g. [[heal:2d6]]
  //   [[condition:KEY]]           e.g. [[condition:poisoned]]
  //   [[condition:KEY:STACKS]]    e.g. [[condition:poisoned:2]]
  //   [[resource:gain:FORMULA]]   e.g. [[resource:gain:1d4]] — affects the acting actor's own Resource pool
  //   [[resource:loss:FORMULA]]   e.g. [[resource:loss:2]]
  // Resolves a [[...]] argument that may be: a literal number; the keyword "dos"
  // (the Degree of Success of the check this text is attached to — only on an
  // actual success, a failed check suppresses the effect entirely); the keyword
  // "empowerment" (how many times the caster empowered the spell, if known);
  // "N*dos" or "N*empowerment" (scale a base amount by either of those counts,
  // e.g. "2*empowerment" = 2 squares per empowerment level); or "?" (ask the
  // user for a value when they click the button). Returns a positive integer,
  // the string "prompt", or the string "suppressed".
  // "?d8" (or "?2d8", "?d8+d4", etc.) prompts for how many dice to roll when clicked:
  // entering 4 for "?d6" rolls 4d6 (see applyPromptDiceCount). This is different from
  // "?*d6", which rolls one d6 and multiplies the total by the entered number.
  const normalizePromptDiceShorthand = (value) => {
    const trimmed = String(value ?? '').trim();
    const match = trimmed.match(/^\?\s*(\d*d\d+(?:\s*[+-]\s*\d*d\d+|\s*[+-]\s*\d+)*)$/i);
    return match ? `promptDice:${match[1].replace(/\s+/g, '')}` : trimmed;
  };

  // Applies the count the user typed for a "?dX" button: the "?" stands in for the number
  // of dice in the first dice term, so "d6" with 4 becomes "4d6". If the first term already
  // has a count ("2d8"), the entered number multiplies it (3 -> "6d8"). Any further terms
  // ("+d4", "+2") are left untouched.
  const applyPromptDiceCount = (base, count) => {
    const n = Math.max(1, Math.floor(Number(count)) || 1);
    return String(base).replace(/(\d*)d(\d+)/i, (_m, existing, faces) => `${(existing ? Number(existing) : 1) * n}d${faces}`);
  };

  const resolveDynamicValue = (rawValue, rollContext) => {
    const normalized = String(rawValue ?? '').trim().toLowerCase();
    const degreeInfo = rollContext?.degreeInfo ?? (rollContext && 'type' in rollContext ? rollContext : null);
    const empowermentUses = rollContext?.empowermentUses ?? null;

    const resolveDegreeCount = () => {
      if (!degreeInfo) return 'prompt';
      if (degreeInfo.type !== 'success' && degreeInfo.type !== 'critical-success') return 'suppressed';
      return Math.max(0, Math.floor(Number(degreeInfo.degrees)) || 0);
    };
    const resolveEmpowermentCount = () => {
      if (empowermentUses === null || empowermentUses === undefined) return 'prompt';
      return Math.max(0, Math.floor(Number(empowermentUses)) || 0);
    };

    const multiplyMatch = normalized.match(/^(\d+(?:\.\d+)?)\s*\*\s*(dos|degrees|empowerment)$/);
    if (multiplyMatch) {
      const multiplier = Number(multiplyMatch[1]);
      const count = multiplyMatch[2] === 'empowerment' ? resolveEmpowermentCount() : resolveDegreeCount();
      if (count === 'prompt' || count === 'suppressed') return count;
      return Math.max(1, Math.floor(multiplier * count) || 1);
    }

    // "?*N" — ask the user for a multiplier when they click, then scale a fixed base
    // amount by it (e.g. "?*2" = per-use value of 2, multiplied by whatever they enter).
    const promptMultiplyMatch = normalized.match(/^\?\s*\*\s*(\d+(?:\.\d+)?)$/);
    if (promptMultiplyMatch) {
      return `promptMultiply:${promptMultiplyMatch[1]}`;
    }

    if (normalized === 'dos' || normalized === 'degrees') {
      const count = resolveDegreeCount();
      return count === 'prompt' || count === 'suppressed' ? count : Math.max(1, count || 1);
    }
    if (normalized === 'empowerment') {
      const count = resolveEmpowermentCount();
      return count === 'prompt' ? count : Math.max(1, count || 1);
    }
    if (normalized === '?' || normalized === 'prompt') return 'prompt';
    const numeric = Math.floor(Number(rawValue));
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 1;
  };

  const renderChatText = (text, actor = null, rollContext = null) => {
    const raw = String(text ?? '').trim();
    if (!raw) return '';
    // Some branches (contest) need the raw Degree-of-Success info directly; resolveDynamicValue
    // needs the full context (degreeInfo + empowermentUses). Accept either a bare degreeInfo-shaped
    // object (legacy callers) or a { degreeInfo, empowermentUses } wrapper (spell casts).
    const degreeInfo = rollContext?.degreeInfo ?? (rollContext && 'type' in rollContext ? rollContext : null);
    return raw.replace(/\[\[\s*(damage|heal|condition|resource|move|save|check|contest)\s*:\s*([^\]]+?)\s*\]\]/gi, (match, kindRaw, argsRaw) => {
      const kind = kindRaw.toLowerCase();
      const args = argsRaw.split(':').map((part) => part.trim()).filter((part) => part.length);

      if (kind === 'damage' || kind === 'heal') {
        let formula = normalizePromptDiceShorthand(args[0]);
        if (!formula) return match;
        const type = kind === 'heal' ? 'healing' : (args[1] || 'damage').toLowerCase();
        const typeLabel = type === 'healing' ? 'Healing' : `${type.charAt(0).toUpperCase()}${type.slice(1)} Damage`;
        const normalizedFormula = formula.trim().toLowerCase();
        // "?*BASE" — ask for a multiplier when clicked, then roll (BASE) * multiplier.
        // BASE can be a plain number or a full dice expression (e.g. "?*2d6"). A bare
        // "?BASE" (e.g. "?d8") is normalized to this same form above.
        const promptMultiplyFormulaMatch = formula.match(/^\?\s*\*\s*(.+)$/i);
        let displayFormula;
        if (formula.startsWith('promptDice:')) {
          displayFormula = formula.slice('promptDice:'.length);
        } else if (promptMultiplyFormulaMatch) {
          formula = `promptMultiply:${promptMultiplyFormulaMatch[1].trim()}`;
          displayFormula = promptMultiplyFormulaMatch[1].trim();
        } else if (normalizedFormula === '?' || normalizedFormula === 'prompt' || normalizedFormula === 'dos' || normalizedFormula === 'degrees' || normalizedFormula === 'empowerment' || /^\d+(?:\.\d+)?\s*\*\s*(dos|degrees|empowerment)$/.test(normalizedFormula)) {
          const dynamicValue = resolveDynamicValue(formula, rollContext);
          if (dynamicValue === 'suppressed') return '';
          formula = dynamicValue === 'prompt' ? 'prompt' : String(dynamicValue);
          displayFormula = formula;
        } else {
          displayFormula = formula;
        }
        const displayLabel = formula === 'prompt'
          ? `Roll ${typeLabel} (choose amount)`
          : formula.startsWith('promptDice:')
            ? `Roll ${typeLabel} (choose number of ${escapeHtmlAttr(displayFormula)})`
            : formula.startsWith('promptMultiply:')
            ? `Roll ${typeLabel} (choose multiplier ×${escapeHtmlAttr(displayFormula)})`
            : `Roll ${escapeHtmlAttr(displayFormula)} ${typeLabel}`;
        return `<button type="button" class="inline-effect-roll" data-inline-kind="roll" data-inline-formula="${escapeHtmlAttr(formula)}" data-inline-type="${escapeHtmlAttr(type)}"><i class="fas fa-dice-d20"></i> ${displayLabel}</button>`;
      }

      if (kind === 'condition') {
        const conditionKey = String(args[0] ?? '').toLowerCase();
        const def = CONDITION_DEFS[conditionKey];
        if (!def) return match;
        const stacksValue = resolveDynamicValue(args[1] ?? '1', rollContext);
        if (stacksValue === 'suppressed') return '';
        const stacksIsPromptMultiply = typeof stacksValue === 'string' && stacksValue.startsWith('promptMultiply:');
        const stackLabel = stacksValue === 'prompt'
          ? ' (choose stacks)'
          : stacksIsPromptMultiply
            ? ` (choose multiplier ×${stacksValue.split(':')[1]})`
            : (def.stackable && stacksValue > 1 ? ` (x${stacksValue})` : '');
        return `<button type="button" class="inline-effect-roll" data-inline-kind="condition" data-inline-condition="${def.key}" data-inline-stacks="${stacksValue}"><i class="fas fa-bolt"></i> Apply ${def.label}${stackLabel}</button>`;
      }

      if (kind === 'resource') {
        const direction = String(args[0] ?? '').toLowerCase() === 'loss' ? 'loss' : 'gain';
        let formula = normalizePromptDiceShorthand(args[1]);
        if (!formula) return match;
        const verb = direction === 'loss' ? 'Lose' : 'Gain';
        const promptMultiplyFormulaMatch = formula.match(/^\?\s*\*\s*(.+)$/i);
        let displayFormula = formula;
        if (formula.startsWith('promptDice:')) {
          displayFormula = formula.slice('promptDice:'.length);
        } else if (promptMultiplyFormulaMatch) {
          displayFormula = promptMultiplyFormulaMatch[1].trim();
          formula = `promptMultiply:${displayFormula}`;
        }
        const displayLabel = formula.startsWith('promptDice:')
          ? `${verb} Resource (choose number of ${escapeHtmlAttr(displayFormula)})`
          : formula.startsWith('promptMultiply:')
          ? `${verb} Resource (choose multiplier ×${escapeHtmlAttr(displayFormula)})`
          : `${verb} ${escapeHtmlAttr(displayFormula)} Resource (Targets)`;
        return `<button type="button" class="inline-effect-roll" data-inline-kind="resource" data-inline-formula="${escapeHtmlAttr(formula)}" data-inline-direction="${direction}"><i class="fas fa-dice-d20"></i> ${displayLabel}</button>`;
      }

      if (kind === 'move') {
        if (!actor?.id) return match;
        const distanceValue = resolveDynamicValue(args[0] ?? '1', rollContext);
        if (distanceValue === 'suppressed') return '';
        const distanceIsPromptMultiply = typeof distanceValue === 'string' && distanceValue.startsWith('promptMultiply:');
        const label = distanceValue === 'prompt'
          ? 'Forced Movement (choose distance)'
          : distanceIsPromptMultiply
            ? `Forced Movement (choose multiplier ×${distanceValue.split(':')[1]})`
            : `Forced Movement (${distanceValue} Square${distanceValue === 1 ? '' : 's'})`;
        return `<button type="button" class="inline-effect-roll" data-inline-kind="move" data-inline-distance="${distanceValue}" data-inline-actor-id="${actor.id}"><i class="fas fa-arrows-alt"></i> ${label}</button>`;
      }

      if (kind === 'save' || kind === 'check') {
        const key = String(args[0] ?? '').toLowerCase();
        const isAttribute = kind === 'save';
        const keyLabel = isAttribute ? attributeLabels[key] : skillLabels[key];
        if (!keyLabel) return match;
        const label = isAttribute ? `${keyLabel} Save` : `${keyLabel} Check`;
        if (args.length < 2) {
          return `<button type="button" class="inline-effect-roll" data-inline-kind="${kind}" data-inline-key="${key}" data-inline-tn="own"><i class="fas fa-dice-d20"></i> ${label}</button>`;
        }
        const tnValue = resolveDynamicValue(args[1], rollContext);
        if (tnValue === 'suppressed') return '';
        const tnIsPromptMultiply = typeof tnValue === 'string' && tnValue.startsWith('promptMultiply:');
        const tnLabel = tnValue === 'prompt' ? '(choose TN)' : tnIsPromptMultiply ? `(choose multiplier ×${tnValue.split(':')[1]})` : `TN ${tnValue}`;
        return `<button type="button" class="inline-effect-roll" data-inline-kind="${kind}" data-inline-key="${key}" data-inline-tn="${tnValue}"><i class="fas fa-dice-d20"></i> ${label} ${tnLabel}</button>`;
      }

      if (kind === 'contest') {
        const key = String(args[0] ?? '').toLowerCase();
        const isAttribute = !!attributeLabels[key];
        const keyLabel = isAttribute ? attributeLabels[key] : skillLabels[key];
        if (!keyLabel) return match;
        if (!degreeInfo || (degreeInfo.type !== 'success' && degreeInfo.type !== 'critical-success')) return '';
        const label = isAttribute ? `${keyLabel} Save` : `${keyLabel} Check`;
        return `<button type="button" class="inline-effect-roll" data-inline-kind="contest" data-inline-key="${key}" data-inline-is-attribute="${isAttribute}" data-inline-degrees="${degreeInfo.degrees}"><i class="fas fa-dice-d20"></i> ${label} (Beat DoS ${degreeInfo.degrees})</button>`;
      }

      return match;
    });
  };
  const getAreaShapeLabel = (shape) => ({
    cone: 'Cone',
    rect: 'Circle / Cube',
    ray: 'Ray',
    radius: 'Radius'
  })[String(shape ?? 'rect').trim()] ?? 'Circle / Cube';

  // Specialization (chosen from the Profession at level 11). Shared by the actor sheet and the Token HUD.
  function getSpecializationFeatures(actor) {
    const currentLevel = Math.max(1, Number(actor.system?.level) || 1);
    const activeProfession = [...(actor.items ?? [])]
      .filter((item) => item.type === 'profession')
      .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
      .slice(0, 1)[0];
    const list = getSpecializationList(activeProfession?.system?.specializations);
    const chosenId = String(actor.system?.specialization ?? '');
    const chosen = list.find((entry) => entry.id === chosenId) ?? null;
    const unlocked = currentLevel >= SPECIALIZATION_UNLOCK_LEVEL;
    return {
      specializationUnlocked: unlocked,
      showSpecializationPanel: !!(actor.type === 'character' && list.length && (unlocked || chosen)),
      specializationOptions: list.map((entry) => ({ id: entry.id, name: entry.name || 'Unnamed Specialization', selected: entry.id === chosenId })),
      chosenSpecializationName: chosen?.name ?? '',
      specializationFeatures: chosen
        ? chosen.features
          .filter((feature) => feature.text && feature.level <= currentLevel)
          .map((feature) => ({
            ...feature,
            actionTypeLabel: getActionTypeLabel(feature.actionType),
            hasArea: !!feature.areaOfEffect,
            areaLabel: feature.areaOfEffect ? `Area: ${getAreaShapeLabel(feature.areaShape)}, Size: ${Number(feature.areaSize) || 1}` : ''
          }))
        : []
    };
  }

  // Shared by the actor sheet's getData() and the Token HUD, so both stay in sync.
  function getProfessionAndRaceFeatures(actor) {
    const currentLevel = Math.max(1, Number(actor.system?.level) || 1);
    const activeProfession = [...(actor.items ?? [])]
      .filter((item) => item.type === 'profession')
      .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
      .slice(0, 1)[0];
    const professionFeatureMap = activeProfession?.system?.features ?? {};
    const professionFeatures = [1, 3, 5, 7, 9]
      .map((level) => {
        const rawEntry = professionFeatureMap[String(level)] ?? professionFeatureMap[level] ?? {};
        const normalized = typeof rawEntry === 'string'
          ? { title: '', text: rawEntry, resourceGain: 0, resourceLoss: 0 }
          : {
              title: rawEntry?.title ?? '',
              text: rawEntry?.text ?? '',
              actionType: rawEntry?.actionType ?? 'major',
              resourceGain: Number(rawEntry?.resourceGain ?? rawEntry?.gain ?? 0) || 0,
              resourceLoss: Number(rawEntry?.resourceLoss ?? rawEntry?.loss ?? 0) || 0,
              areaOfEffect: !!rawEntry?.areaOfEffect,
              areaColor: rawEntry?.areaColor,
              areaSize: rawEntry?.areaSize,
              areaShape: rawEntry?.areaShape,
              areaRayLength: rawEntry?.areaRayLength,
              areaRayWidth: rawEntry?.areaRayWidth
            };
        const hasArea = !!normalized.areaOfEffect;
        return {
          level,
          title: String(normalized.title ?? '').trim(),
          text: String(normalized.text ?? '').trim(),
          actionTypeLabel: getActionTypeLabel(normalized.actionType),
          resourceGain: Number(normalized.resourceGain) || 0,
          resourceLoss: Number(normalized.resourceLoss) || 0,
          hasArea,
          areaLabel: hasArea ? `Area: ${getAreaShapeLabel(normalized.areaShape)}, Size: ${Number(normalized.areaSize) || 1}` : '',
          areaColor: normalized.areaColor ?? '#6366f1',
          areaSize: Number(normalized.areaSize) || 1,
          areaShape: normalized.areaShape ?? 'rect',
          areaRayLength: Number(normalized.areaRayLength) || 1,
          areaRayWidth: Number(normalized.areaRayWidth) || 1
        };
      })
      .filter((feature) => feature.text && feature.level <= currentLevel);

    const activeRace = [...(actor.items ?? [])]
      .filter((item) => item.type === 'race')
      .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
      .slice(0, 1)[0];
    const raceFeatureMap = activeRace?.system?.features ?? {};
    const raceFeatureUsage = actor.system?.raceFeatureUsage ?? {};
    const hasRace = !!(activeRace || actor.system?.race);
    const raceFeatures = [1, 5, 10, 15]
      .map((level) => {
        const rawEntry = raceFeatureMap[String(level)] ?? raceFeatureMap[level] ?? {};
        const normalized = typeof rawEntry === 'string'
          ? { title: '', text: rawEntry, uses: 0 }
          : {
              title: rawEntry?.title ?? '',
              text: rawEntry?.text ?? '',
              actionType: rawEntry?.actionType ?? 'major',
              uses: Number(rawEntry?.uses ?? rawEntry?.usesPerDay ?? rawEntry?.limit ?? 0) || 0,
              areaOfEffect: !!rawEntry?.areaOfEffect,
              areaColor: rawEntry?.areaColor,
              areaSize: rawEntry?.areaSize,
              areaShape: rawEntry?.areaShape,
              areaRayLength: rawEntry?.areaRayLength,
              areaRayWidth: rawEntry?.areaRayWidth
            };
        const usedCount = Number(raceFeatureUsage[String(level)] ?? raceFeatureUsage[level] ?? 0) || 0;
        const hasArea = !!normalized.areaOfEffect;
        return {
          level,
          title: String(normalized.title ?? '').trim(),
          text: String(normalized.text ?? '').trim(),
          actionTypeLabel: getActionTypeLabel(normalized.actionType),
          uses: Number(normalized.uses) || 0,
          usedCount,
          remainingUses: Math.max(0, (Number(normalized.uses) || 0) - usedCount),
          hasArea,
          areaLabel: hasArea ? `Area: ${getAreaShapeLabel(normalized.areaShape)}, Size: ${Number(normalized.areaSize) || 1}` : '',
          areaColor: normalized.areaColor ?? '#6366f1',
          areaSize: Number(normalized.areaSize) || 1,
          areaShape: normalized.areaShape ?? 'rect',
          areaRayLength: Number(normalized.areaRayLength) || 1,
          areaRayWidth: Number(normalized.areaRayWidth) || 1
        };
      })
      .filter((feature) => feature.text && feature.level <= currentLevel);

    return { professionFeatures, raceFeatures, activeRace, hasRace };
  }

  // Shared by the actor sheet's getData() and the Token HUD, so both stay in sync.
  function getWeaponTechniqueState(actor) {
    const weaponTechniqueItems = [...(actor.items ?? [])]
      .filter((item) => item.type === 'weaponTechnique')
      .map((item) => {
        const cost = Math.max(0, Math.floor(Number(item.system?.resourceCostToBegin) || 0));
        return { id: item.id, name: cost ? `${item.name} (${cost} Resource)` : item.name };
      });
    const activeTechniqueState = actor.system?.activeWeaponTechnique ?? {};
    const activeTechniqueItem = activeTechniqueState.itemId ? actor.items.get(activeTechniqueState.itemId) : null;
    let activeWeaponTechnique = null;
    if (activeTechniqueItem && activeTechniqueItem.type === 'weaponTechnique') {
      const currentStage = Math.min(3, Math.max(1, Number(activeTechniqueState.stage) || 1));
      const chosenOptions = activeTechniqueState.chosenOptions ?? {};
      const stages = [];
      for (let stageNumber = 1; stageNumber <= currentStage; stageNumber++) {
        const stageKey = String(stageNumber);
        const stageData = activeTechniqueItem.system?.stages?.[stageKey] ?? {};
        const chosenOptionKey = String(chosenOptions[stageKey] ?? '');
        const options = Object.entries(stageData.options ?? {}).map(([key, option]) => ({
          key,
          name: option?.name || `Option ${key}`,
          description: String(option?.description ?? '').trim(),
          chosen: key === chosenOptionKey
        }));
        stages.push({
          stageNumber,
          stageKey,
          name: stageData.name || `Stage ${stageKey}`,
          isCurrent: stageNumber === currentStage,
          resourceCostToAdvance: Math.max(0, Math.floor(Number(stageData.resourceCostToAdvance) || 0)),
          options,
          chosenOption: options.find((option) => option.chosen) ?? null
        });
      }
      activeWeaponTechnique = {
        itemId: activeTechniqueItem.id,
        itemName: activeTechniqueItem.name,
        skillLabel: skillLabels[activeTechniqueItem.system?.skill] ?? activeTechniqueItem.system?.skill,
        stage: currentStage,
        isFinalStage: currentStage === 3,
        stages
      };
    }
    return { weaponTechniqueItems, activeWeaponTechnique };
  }
  const getActorOwnerColor = (actor) => {
    const ownerLevel = CONST.DOCUMENT_OWNERSHIP_LEVELS?.OWNER ?? 3;
    const owner = game.users.find((user) => !user.isGM && (actor?.ownership?.[user.id] ?? actor?.ownership?.default ?? 0) >= ownerLevel)
      ?? game.users.find((user) => (actor?.ownership?.[user.id] ?? 0) >= ownerLevel)
      ?? game.users.activeGM
      ?? game.user;
    return /^#[0-9a-f]{6}$/i.test(String(owner?.color ?? '')) ? owner.color : '#5a67d8';
  };
  const getTalentsForSkill = (actor, skillKey) => [...(actor?.items ?? [])]
    .filter((item) => item.type === 'talent' && String(item.system?.skill ?? '').trim() === skillKey)
    .sort((a, b) => (Number(a.system?.tier) || 0) - (Number(b.system?.tier) || 0) || String(a.name ?? '').localeCompare(String(b.name ?? '')));
  const skillTalentsChatContent = (actor, skillKey) => {
    const talents = getTalentsForSkill(actor, skillKey);
    if (!talents.length) return '';
    const talentContent = talents.map((talent) => {
      const description = String(talent.system?.description ?? '').trim();
      const usesPerDay = Number(talent.system?.usesPerDay) || 0;
      const areaButton = configuredAreaButton(talent.system);
      return `
        <details>
          <summary>${talent.name || 'Talent'}${Number(talent.system?.tier) ? ` (Tier ${Number(talent.system?.tier)})` : ''}</summary>
          ${usesPerDay > 0 ? `<p><strong>Uses / Day:</strong> ${usesPerDay}</p>` : ''}
          ${description ? `<p>${renderChatText(description, actor)}</p>` : '<p>No description supplied.</p>'}
          ${areaButton}
          ${itemEffectsChatContent(talent, actor)}
        </details>
      `;
    }).join('');
    return `<section class="d100-chat-talents"><strong>${skillLabels[skillKey] ?? skillKey} Talents</strong>${talentContent}</section>`;
  };
  async function executeNpcAction(actor, item, { automaticAura = false, skillCheck = null } = {}) {
    if (!actor || item?.type !== 'npcAction' || item.flags?.['d100-system']?.recharging) return false;
    const dice = String(item.system?.dice ?? '').trim();
    const effectType = String(item.system?.effectType ?? 'healing');
    const effectLabel = effectType === 'healing' ? 'Healing' : `${getResistanceTypeLabel(effectType)} Damage`;
    const description = String(item.system?.description ?? '').trim();
    const messageRolls = [];
    let rollContent = '';
    let skillCheckContent = '';
    if (skillCheck) {
      messageRolls.push(skillCheck.roll);
      skillCheckContent = `
        <p class="d100-chat-card-breakdown">${skillCheck.attributeLabel} ${skillCheck.isSkillCheck ? 'Skill' : ''} Check: TN ${skillCheck.targetNumber} (${skillCheck.attributeValue}×10 + ${skillCheck.checkBonus} ${skillCheck.isSkillCheck ? 'Skill Bonus' : skillCheck.attributeLabel} + ${skillCheck.songs} Songs - ${skillCheck.swords} Swords)</p>
        <div class="d100-chat-card-result outcome-${skillCheck.degreeInfo.type}">
          <span class="d100-chat-card-roll-total">${skillCheck.roll.total}</span>
          <span class="d100-chat-card-outcome-label">${skillCheck.degreeInfo.label}</span>
        </div>
      `;
    }
    if (dice) {
      const roll = await new Roll(parseDiceExpression(dice)).evaluate();
      messageRolls.push(roll);
      if (effectType === 'healing') {
        rollContent = `<p class="d100-chat-card-text"><strong>${effectLabel}:</strong> ${roll.total} (${roll.formula})</p>${buildApplyEffectButton(roll.total, effectType)}`;
      } else {
        // Same reasoning as Weapon items: an own-type damage bonus (typically from an
        // Active Effect on this Action, e.g. an NPC ability empowered by a buff) is
        // folded into this same total and single Apply button rather than needing a
        // separate application, since two separate applications would each
        // independently subtract the target's Defense. A bonus in a different type
        // (e.g. a Fire-damage bonus riding alongside this Action's own Slashing) gets
        // its own button instead, since Resistance is checked per type — flagged to
        // skip Defense since the primary button above already accounted for it once.
        const damageBonuses = getWeaponDamageBonuses(item);
        const ownTypeBonus = Math.max(0, Math.floor(Number(damageBonuses[effectType]) || 0));
        const totalAmount = roll.total + ownTypeBonus;
        const ownTypeBonusNote = ownTypeBonus ? ` + ${ownTypeBonus} (Bonus)` : '';
        const otherTypeButtons = Object.entries(damageBonuses)
          .filter(([type, value]) => type !== effectType && Math.floor(Number(value) || 0) > 0)
          .map(([type, value]) => `<p class="d100-chat-card-text"><strong>${getResistanceTypeLabel(type)} Damage:</strong> ${Math.floor(Number(value))}</p>${buildApplyEffectButton(Math.floor(Number(value)), type, null, { ignoreDefense: true, showHalfButton: false })}`)
          .join('');
        rollContent = `<p class="d100-chat-card-text"><strong>${effectLabel}:</strong> ${roll.total} (${roll.formula})${ownTypeBonusNote} = ${totalAmount}</p>${buildApplyEffectButton(totalAmount, effectType)}${otherTypeButtons}`;
      }
    }

    const recharge = Math.max(0, Math.floor(Number(item.system?.recharge) || 0));
    if (recharge > 0) {
      await item.update({
        'flags.d100-system.recharging': true,
        'flags.d100-system.rechargeProgress': 0
      });
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="d100-chat-card">
          <div class="d100-chat-card-header">
            <img src="${actor.img || 'icons/svg/mystery-man.svg'}" alt="${actor.name}" />
            <div class="d100-chat-card-header-text">
              <span class="d100-chat-card-title">${item.name}</span>
              <span class="d100-chat-card-subtitle">${actor.name} · ${automaticAura ? 'Aura Action' : getActionTypeLabel(item.system?.actionType)}</span>
            </div>
          </div>
          <div class="d100-chat-card-body">
            ${skillCheckContent}
            ${rollContent}
            ${recharge > 0 ? `<p class="d100-chat-card-breakdown">Recharge: 0 / ${recharge}</p>` : ''}
            ${description ? `<details><summary>Description</summary><p>${renderChatText(description, actor, skillCheck?.degreeInfo ?? null)}</p></details>` : ''}
            ${configuredAreaButton(item.system)}
            ${itemEffectsChatContent(item, actor)}
          </div>
        </div>
      `,
      rolls: messageRolls
    });
    return true;
  }
  const isAutomaticEffectSource = (item) => item?.type === 'race'
    || item?.type === 'armor' && item.system?.equipped !== false && !isItemBroken(item);
  const automaticEffectSyncs = new Map();
  async function normalizeAutomaticItemEffects(item) {
    if (item?.type !== 'race') return;
    for (const effect of getItemEffects(item).filter((entry) => entry.transfer)) {
      await effect.update({ transfer: false }, { d100SkipAutomaticSync: true });
    }
  }
  async function doSyncAutomaticItemEffects(item) {
    const actor = item?.actor;
    if (!actor || !isAutomaticEffectSource(item)) return;
    await normalizeAutomaticItemEffects(item);

    const existing = [...actor.effects]
      .filter((effect) => effect.flags?.['d100-system']?.sourceItemId === item.id || item.type === 'race' && effect.origin === item.uuid);
    const disabledStateBySourceEffectId = new Map();
    for (const effect of existing) {
      const sourceEffectId = effect.flags?.['d100-system']?.sourceEffectId;
      if (sourceEffectId) disabledStateBySourceEffectId.set(sourceEffectId, effect.disabled);
    }
    const existingIds = existing.map((effect) => effect.id);
    if (existingIds.length) await actor.deleteEmbeddedDocuments('ActiveEffect', existingIds);

    const suppressedIds = new Set(actor.flags?.['d100-system']?.suppressedAutoEffects ?? []);
    const effects = getItemEffects(item)
      .filter((effect) => item.type === 'race' || !effect.transfer)
      .filter((effect) => !suppressedIds.has(effect.id))
      .map((effect) => {
        const effectData = effect.toObject();
        if (item.type === 'race') effectData.transfer = false;
        if (disabledStateBySourceEffectId.has(effect.id)) {
          effectData.disabled = disabledStateBySourceEffectId.get(effect.id);
        }
        effectData.flags = foundry.utils.mergeObject(effectData.flags ?? {}, {
          'd100-system': {
            sourceItemId: item.id,
            sourceEffectId: effect.id,
            automaticSource: true
          }
        });
        return effectData;
      });
    if (effects.length) await actor.createEmbeddedDocuments('ActiveEffect', effects, { d100SkipAutomaticSync: true });

    // Final safety sweep: Foundry's own native transfer mechanism can independently
    // materialize a copy of a transfer:true item effect on the actor, separately from
    // (and potentially racing against) the manual sync above. Collapse any lingering
    // duplicates for this item down to exactly one per source effect, whether or not
    // they carry our own tracking flags.
    const survivors = [...actor.effects]
      .filter((effect) => effect.flags?.['d100-system']?.sourceItemId === item.id || item.type === 'race' && effect.origin === item.uuid);
    const seenKeys = new Set();
    const extraIds = [];
    for (const effect of survivors) {
      const key = effect.flags?.['d100-system']?.sourceEffectId ?? `name:${effect.name}`;
      if (seenKeys.has(key)) {
        extraIds.push(effect.id);
      } else {
        seenKeys.add(key);
      }
    }
    if (extraIds.length) await actor.deleteEmbeddedDocuments('ActiveEffect', extraIds, { d100SkipAutomaticSync: true });
  }
  async function syncAutomaticItemEffects(item) {
    const key = item?.uuid ?? item?.id;
    if (!key) return;
    const previousSync = automaticEffectSyncs.get(key) ?? Promise.resolve();
    const nextSync = previousSync.catch(() => undefined).then(() => doSyncAutomaticItemEffects(item));
    automaticEffectSyncs.set(key, nextSync);
    try {
      await nextSync;
    } finally {
      if (automaticEffectSyncs.get(key) === nextSync) automaticEffectSyncs.delete(key);
    }
  }
  async function clearAutomaticItemEffects(item) {
    const actor = item?.actor;
    if (!actor) return;
    const effectIds = [...actor.effects]
      .filter((effect) => effect.flags?.['d100-system']?.sourceItemId === item.id)
      .map((effect) => effect.id);
    if (effectIds.length) await actor.deleteEmbeddedDocuments('ActiveEffect', effectIds);
  }
  async function replaceItemEffectsFromSource(targetItem, sourceItem) {
    if (!targetItem || !sourceItem || targetItem.uuid === sourceItem.uuid) return;
    const existingEffectIds = [...targetItem.effects].map((effect) => effect.id);
    if (existingEffectIds.length) await targetItem.deleteEmbeddedDocuments('ActiveEffect', existingEffectIds, { d100SkipAutomaticSync: true });

    const effectCopies = getItemEffects(sourceItem).map((effect) => {
      const effectData = effect.toObject();
      if (targetItem.type === 'race') effectData.transfer = false;
      return effectData;
    });
    if (effectCopies.length) await targetItem.createEmbeddedDocuments('ActiveEffect', effectCopies, { d100SkipAutomaticSync: true });
  }
  async function getRaceLanguageUpdates(actor, raceSystem) {
    const knownLanguages = actor?.system?.languagesKnown ?? {};
    const fixedLanguageKeys = Object.entries(raceSystem?.languages ?? {})
      .filter(([, enabled]) => !!enabled)
      .map(([key]) => key);
    const updates = fixedLanguageKeys.reduce((acc, key) => {
      acc[`system.languagesKnown.${key}`] = true;
      return acc;
    }, {});

    const fixedLanguageSet = new Set(fixedLanguageKeys);
    const configuredChoiceGroups = Object.entries(raceSystem?.languageChoiceGroups ?? {})
      .map(([id, group], index) => ({
        id,
        label: String(group?.label ?? '').trim() || `Language Choice ${index + 1}`,
        mode: group?.mode === 'specific' ? 'specific' : 'any',
        languages: Object.entries(group?.languages ?? {})
          .filter(([, enabled]) => !!enabled)
          .map(([key]) => key)
      }));
    const legacyChoiceCount = Math.max(0, Math.floor(Number(raceSystem?.languageChoices) || 0));
    const legacyChoiceGroups = !configuredChoiceGroups.length && legacyChoiceCount
      ? Array.from({ length: legacyChoiceCount }, (_, index) => ({ id: `legacy${index}`, label: `Language Choice ${index + 1}`, mode: 'any', languages: [] }))
      : [];
    const choiceGroups = configuredChoiceGroups.length ? configuredChoiceGroups : legacyChoiceGroups;
    if (!choiceGroups.length) return updates;

    const selectedLanguageKeys = new Set(fixedLanguageKeys);
    const validChoiceGroups = choiceGroups.map((group) => {
      const allowedLanguages = group.mode === 'specific'
        ? languageOptions.filter((language) => group.languages.includes(language.key))
        : languageOptions;
      return {
        ...group,
        languageOptions: allowedLanguages.filter((language) => !selectedLanguageKeys.has(language.key) && !knownLanguages[language.key])
      };
    }).filter((group) => group.languageOptions.length);
    if (!validChoiceGroups.length) return updates;

    const fieldHtml = validChoiceGroups.map((group, index) => {
      const optionHtml = group.languageOptions.map((language) => `<option value="${language.key}">${language.label}</option>`).join('');
      return `
      <div class="form-group">
        <label>${group.label}</label>
        <select name="language${index}" data-race-language-choice>${optionHtml}</select>
      </div>
    `;
    }).join('');

    const selected = await new Promise((resolve) => {
      new Dialog({
        title: 'Choose Race Languages',
        content: `<div class="d100-system"><form>${fieldHtml}</form></div>`,
        buttons: {
          apply: {
            label: 'Apply',
            callback: (html) => {
              const form = html[0].querySelector('form');
              const formData = new foundry.applications.ux.FormDataExtended(form).object;
              const selectedKeys = Object.values(formData);
              if (new Set(selectedKeys).size !== selectedKeys.length) {
                ui.notifications.warn('Choose a different language for each Race language choice.');
                return false;
              }
              const invalidKey = selectedKeys.find((key) => selectedLanguageKeys.has(key) || knownLanguages[key]);
              if (invalidKey) {
                ui.notifications.warn(`${languageOptions.find((language) => language.key === invalidKey)?.label ?? invalidKey} is already known or already granted by this Race.`);
                return false;
              }
              resolve(formData);
            }
          }
        },
        default: 'apply',
        close: () => resolve(null),
        render: (html) => {
          const selects = [...html[0].querySelectorAll('[data-race-language-choice]')];
          const updateDisabledOptions = () => {
            const usedValues = new Set();
            selects.forEach((select) => {
              select.querySelectorAll('option').forEach((option) => {
                option.disabled = selectedLanguageKeys.has(option.value) || !!knownLanguages[option.value] || usedValues.has(option.value);
              });
              if (select.selectedOptions[0]?.disabled) {
                const replacement = [...select.options].find((option) => !option.disabled);
                if (replacement) select.value = replacement.value;
              }
              if (select.value) usedValues.add(select.value);
            });
          };
          selects.forEach((select) => select.addEventListener('change', updateDisabledOptions));
          updateDisabledOptions();
        }
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });

    if (!selected) {
      ui.notifications.warn('Choose Race languages before applying this Race.');
      return null;
    }

    Object.values(selected).forEach((key) => {
      if (languageOptions.some((language) => language.key === key)) {
        updates[`system.languagesKnown.${key}`] = true;
        selectedLanguageKeys.add(key);
      }
    });
    return updates;
  }
  const resistanceTypeOptions = [
    { value: 'bludgeoning', label: 'Bludgeoning' },
    { value: 'piercing', label: 'Piercing' },
    { value: 'slashing', label: 'Slashing' },
    { value: 'acid', label: 'Acid' },
    { value: 'cold', label: 'Cold' },
    { value: 'fire', label: 'Fire' },
    { value: 'force', label: 'Force' },
    { value: 'lightning', label: 'Lightning' },
    { value: 'necrotic', label: 'Necrotic' },
    { value: 'poison', label: 'Poison' },
    { value: 'psychic', label: 'Psychic' },
    { value: 'radiant', label: 'Radiant' },
    { value: 'thunder', label: 'Thunder' }
  ];

  const skillGroups = [
    {
      label: 'General',
      keys: ['acrobatics', 'alchemy', 'athletics', 'crafting', 'investigation', 'knowledge', 'languages', 'luck', 'magecraft', 'medicine', 'performance', 'sleight_of_hand', 'speechcraft', 'stealth', 'survival', 'vehicles'],
      allowedAttributes: ['strength', 'toughness', 'observation', 'reflex', 'majesty'],
      columns: 2
    },
    {
      label: 'Weapon',
      keys: ['heavy_weapons', 'light_weapons', 'magic_weapons', 'ranged_weapons', 'special_weapons'],
      allowedAttributes: ['strength', 'toughness', 'observation', 'reflex', 'majesty']
    },
    {
      label: 'Defense',
      keys: ['armor', 'evasion', 'shields'],
      allowedAttributes: ['strength', 'toughness', 'observation', 'reflex', 'majesty']
    },
    {
      label: 'Magic',
      keys: ['cosmic_magic', 'druidic_magic', 'elemental_magic', 'light_magic', 'shadow_magic'],
      allowedAttributes: ['observation', 'majesty']
    }
  ];

  function getDragItemData(event) {
    if (!event) return null;

    const nativeEvent = event.originalEvent ?? event;
    if (typeof DragEvent !== 'undefined' && nativeEvent instanceof DragEvent) {
      if (typeof TextEditor?.getDragEventData === 'function') {
        const dragData = TextEditor.getDragEventData(nativeEvent);
        if (dragData) return dragData;
      }
    }

    const transfer = nativeEvent?.dataTransfer ?? event?.dataTransfer;
    if (transfer && typeof transfer.getData === 'function') {
      const rawJson = transfer.getData('application/json') || transfer.getData('text/plain');
      if (rawJson) {
        try {
          return JSON.parse(rawJson);
        } catch (err) {
          return null;
        }
      }
    }

    return null;
  }

  function getResistanceTypeLabel(type) {
    const normalized = String(type ?? '').trim().toLowerCase();
    const match = resistanceTypeOptions.find((option) => option.value === normalized);
    return match ? match.label : normalized || 'Unknown';
  }

  function getResistanceSources(actor) {
    const sources = [];
    if (!actor) return sources;

    const actorSystem = actor.system ?? {};
    // actor.items is a Foundry Collection, not a plain Array — Array.isArray() on it
    // is always false, which silently produced an empty list here. Spread it instead,
    // which works for both a real Collection and (defensively) a plain array.
    const itemEntries = actor.items ? [...actor.items] : [];

    itemEntries.forEach((item) => {
      const itemSystem = item?.system ?? {};
      const isAutomaticSource = isAutomaticEffectSource(item);
      if (typeof itemSystem.resistance === 'number' && itemSystem.resistance !== 0) {
        sources.push({ source: item.name, type: 'generic', value: Number(itemSystem.resistance) || 0 });
      }

      // system.resistances is the manually-set "Resistances Gained" field on the item
      // sheet itself (race/armor items included) — always apply it, since it's a
      // direct, standalone value rather than something granted via ActiveEffects.
      // Only counts for armor that's actually equipped.
      const armorUnavailable = item.type === 'armor' && (item.system?.equipped === false || isItemBroken(item));
      if (!armorUnavailable && itemSystem.resistances && typeof itemSystem.resistances === 'object') {
        Object.entries(itemSystem.resistances).forEach(([key, value]) => {
          const numericValue = Number(value) || 0;
          if (numericValue !== 0) {
            sources.push({ source: item.name, type: String(key), value: numericValue });
          }
        });
      }

      // These other nested maps mirror what an item's own ActiveEffects would already
      // grant automatically for race/armor items, so they're skipped there to avoid
      // double-counting the same resistance from two different mechanisms.
      const nestedResistanceMaps = [
        itemSystem.damageResistances,
        itemSystem.resistanceMap,
        itemSystem.effects?.resistances,
        itemSystem.effectResistances
      ];

      nestedResistanceMaps.forEach((map) => {
        if (isAutomaticSource) return;
        if (!map || typeof map !== 'object') return;
        Object.entries(map).forEach(([key, value]) => {
          const numericValue = Number(value) || 0;
          if (numericValue !== 0) {
            sources.push({ source: item.name, type: String(key), value: numericValue });
          }
        });
      });
    });

    const actorMaps = [
      actorSystem.resistance,
      actorSystem.resistanceValues,
      actorSystem.damageResistances,
      actorSystem.effectResistances,
      actorSystem.effects?.resistances
    ];

    actorMaps.forEach((map) => {
      if (!map || typeof map !== 'object') return;
      Object.entries(map).forEach(([key, value]) => {
        const numericValue = Number(value) || 0;
        if (numericValue !== 0) {
          sources.push({ source: actor.name || 'Character', type: String(key), value: numericValue });
        }
      });
    });

    return sources;
  }

  function getResistanceBaseValue(actor, damageType) {
    const normalizedType = String(damageType ?? '').trim().toLowerCase();
    if (!normalizedType) return 0;

    return getResistanceSources(actor)
      .filter((entry) => String(entry.type ?? '').trim().toLowerCase() === normalizedType)
      .reduce((total, entry) => total + (Number(entry.value) || 0), 0);
  }

  function getActorConditionEffects(actor) {
    return [...(actor?.effects ?? [])].filter((effect) => !!CONDITION_DEFS[effect.flags?.['d100-system']?.condition]);
  }

  function getActorConditionStacks(actor, conditionKey) {
    const effect = getActorConditionEffects(actor).find((entry) => entry.flags?.['d100-system']?.condition === conditionKey);
    if (!effect) return 0;
    const def = CONDITION_DEFS[conditionKey];
    if (!def?.stackable) return effect ? 1 : 0;
    return Math.max(1, Math.floor(Number(effect.flags?.['d100-system']?.stacks) || 1));
  }

  function getActorActiveConditions(actor) {
    return getActorConditionEffects(actor).map((effect) => {
      const key = effect.flags['d100-system'].condition;
      const def = CONDITION_DEFS[key];
      const stacks = def.stackable ? Math.max(1, Math.floor(Number(effect.flags['d100-system'].stacks) || 1)) : 1;
      return { key, def, stacks, effectId: effect.id };
    });
  }

  function calculateConditionOwnRollBonus(actor) {
    let songs = 0;
    let swords = 0;
    for (const { def, stacks } of getActorActiveConditions(actor)) {
      if (def.ownSwordsPerStack) swords += def.ownSwordsPerStack * stacks;
      if (def.ownSongsPerStack) songs += def.ownSongsPerStack * stacks;
    }
    return { songs, swords };
  }

  function calculateConditionIncomingDamageBonus(actor) {
    let bonus = 0;
    for (const { def, stacks } of getActorActiveConditions(actor)) {
      if (def.takenDamageBonusPerStack) bonus += def.takenDamageBonusPerStack * stacks;
    }
    return bonus;
  }

  function calculateConditionMovementOverride(actor) {
    const conditions = getActorActiveConditions(actor);
    let penalty = 0;
    let forceZero = false;
    for (const { def, stacks } of conditions) {
      if (def.movementPenaltyPerStack) penalty += def.movementPenaltyPerStack * stacks;
      if (def.movementOverrideZero) forceZero = true;
    }
    return { penalty, forceZero };
  }

  function calculateAttackerConditionBonus(targetActor, { isMelee = true } = {}) {
    let songs = 0;
    let swords = 0;
    for (const { def } of getActorActiveConditions(targetActor)) {
      if (isMelee && def.attackerSongsAgainstMelee) songs += def.attackerSongsAgainstMelee;
      if (!isMelee && def.attackerSongsAgainstRanged) songs += def.attackerSongsAgainstRanged;
      if (isMelee && def.attackerSwordsAgainstMelee) swords += def.attackerSwordsAgainstMelee;
      if (!isMelee && def.attackerSwordsAgainstRanged) swords += def.attackerSwordsAgainstRanged;
    }
    return { songs, swords };
  }

  const VITAL_MODIFIER_INDICATOR_DEFS = [
    { key: 'health-buffed', vital: 'health', direction: 'positive', name: 'Health Increased', img: 'icons/svg/heal.svg' },
    { key: 'health-debuffed', vital: 'health', direction: 'negative', name: 'Health Decreased', img: 'icons/svg/downgrade.svg' },
    { key: 'resource-buffed', vital: 'resource', direction: 'positive', name: 'Resource Increased', img: 'icons/svg/upgrade.svg' },
    { key: 'resource-debuffed', vital: 'resource', direction: 'negative', name: 'Resource Decreased', img: 'icons/svg/ice-aura.svg' }
  ];

  // Register these auto-applied indicator statuses (Vital Modifiers, Reaction Used) into
  // CONFIG.statusEffects so Foundry treats their icons as recognized statuses on tokens,
  // rather than requiring "Show Icon?" to be checked manually on each effect.
  CONFIG.statusEffects.push(
    ...VITAL_MODIFIER_INDICATOR_DEFS.map((def) => ({
      id: def.key,
      name: def.name,
      img: def.img,
      flags: { 'd100-system': { vitalIndicator: def.key } }
    })),
    {
      id: 'reaction-used',
      name: 'Reaction Used',
      img: 'icons/svg/downgrade.svg',
      flags: { 'd100-system': { reactionIndicator: true } }
    },
    {
      id: 'over-moved',
      name: 'Over Movement',
      img: 'icons/svg/wing.svg',
      flags: { 'd100-system': { overMovedIndicator: true } }
    }
  );

  async function buildStatusEffectData(statusId, name, img, extraFlags) {
    let effectData;
    if (typeof ActiveEffect.fromStatusEffect === 'function') {
      const built = await ActiveEffect.fromStatusEffect(statusId);
      effectData = built?.toObject ? built.toObject() : built;
    }
    if (!effectData) {
      effectData = { name, img, statuses: [statusId] };
    }
    effectData.name = name;
    effectData.img = img;
    effectData.statuses = [statusId];
    effectData.disabled = false;
    effectData.flags = foundry.utils.mergeObject(effectData.flags ?? {}, { 'd100-system': extraFlags });
    return effectData;
  }

  async function syncVitalModifierIndicators(actor) {
    if (!actor) return;
    for (const def of VITAL_MODIFIER_INDICATOR_DEFS) {
      const modifier = Number(actor.system?.[def.vital]?.modifier) || 0;
      const shouldShow = def.direction === 'positive' ? modifier > 0 : modifier < 0;
      const matches = actor.effects.filter((effect) => effect.flags?.['d100-system']?.vitalIndicator === def.key);
      if (shouldShow && !matches.length) {
        const effectData = await buildStatusEffectData(def.key, def.name, def.img, { vitalIndicator: def.key });
        await actor.createEmbeddedDocuments('ActiveEffect', [effectData]);
      } else if (!shouldShow && matches.length) {
        await actor.deleteEmbeddedDocuments('ActiveEffect', matches.map((effect) => effect.id));
      } else if (shouldShow && matches.length > 1) {
        await actor.deleteEmbeddedDocuments('ActiveEffect', matches.slice(1).map((effect) => effect.id));
      }
    }
  }

  async function syncReactionUsedIndicator(combatant) {
    const actor = combatant?.actor;
    if (!actor) return;
    const used = !!combatant.flags?.['d100-system']?.reactionUsed;
    const matches = actor.effects.filter((effect) => effect.flags?.['d100-system']?.reactionIndicator);
    if (used && !matches.length) {
      const effectData = await buildStatusEffectData('reaction-used', 'Reaction Used', 'icons/svg/downgrade.svg', { reactionIndicator: true });
      await actor.createEmbeddedDocuments('ActiveEffect', [effectData]);
    } else if (!used && matches.length) {
      await actor.deleteEmbeddedDocuments('ActiveEffect', matches.map((effect) => effect.id));
    } else if (used && matches.length > 1) {
      await actor.deleteEmbeddedDocuments('ActiveEffect', matches.slice(1).map((effect) => effect.id));
    }
  }

  async function syncOverMovedIndicator(combatant) {
    const actor = combatant?.actor;
    if (!actor) return;
    const overMoved = !!combatant.flags?.['d100-system']?.overMoved;
    const matches = actor.effects.filter((effect) => effect.flags?.['d100-system']?.overMovedIndicator);
    if (overMoved && !matches.length) {
      const effectData = await buildStatusEffectData('over-moved', 'Over Movement', 'icons/svg/wing.svg', { overMovedIndicator: true });
      await actor.createEmbeddedDocuments('ActiveEffect', [effectData]);
    } else if (!overMoved && matches.length) {
      await actor.deleteEmbeddedDocuments('ActiveEffect', matches.map((effect) => effect.id));
    } else if (overMoved && matches.length > 1) {
      await actor.deleteEmbeddedDocuments('ActiveEffect', matches.slice(1).map((effect) => effect.id));
    }
  }

  async function applyConditionToActor(actor, conditionKey, stacksToAdd = 1) {
    const def = CONDITION_DEFS[conditionKey];
    if (!actor || !def) return;
    const matches = getActorConditionEffects(actor).filter((entry) => entry.flags?.['d100-system']?.condition === conditionKey);
    if (matches.length) {
      const [existing, ...duplicates] = matches;
      if (duplicates.length) await actor.deleteEmbeddedDocuments('ActiveEffect', duplicates.map((entry) => entry.id));
      if (!def.stackable) return;
      const newStacks = Math.max(1, (Math.floor(Number(existing.flags?.['d100-system']?.stacks) || 1)) + Math.floor(stacksToAdd));
      await existing.update({ 'flags.d100-system.stacks': newStacks });
      return;
    }

    let effectData;
    if (typeof ActiveEffect.fromStatusEffect === 'function') {
      const built = await ActiveEffect.fromStatusEffect(def.key);
      effectData = built?.toObject ? built.toObject() : built;
    }
    if (!effectData) {
      effectData = { name: def.label, img: def.icon, statuses: [def.key] };
    }
    effectData.name = def.label;
    effectData.img = def.icon;
    effectData.statuses = [def.key];
    effectData.disabled = false;
    effectData.flags = foundry.utils.mergeObject(effectData.flags ?? {}, {
      'd100-system': { condition: def.key, stacks: def.stackable ? Math.max(1, Math.floor(stacksToAdd)) : 1 }
    });


    await actor.createEmbeddedDocuments('ActiveEffect', [effectData]);
  }

  async function removeConditionStacks(actor, conditionKey, stacksToRemove = null) {
    const existing = getActorConditionEffects(actor).find((entry) => entry.flags?.['d100-system']?.condition === conditionKey);
    if (!existing) return;
    const def = CONDITION_DEFS[conditionKey];
    const currentStacks = def.stackable ? Math.max(1, Math.floor(Number(existing.flags?.['d100-system']?.stacks) || 1)) : 1;
    if (stacksToRemove === null || stacksToRemove >= currentStacks) {
      await existing.delete();
      return;
    }
    await existing.update({ 'flags.d100-system.stacks': currentStacks - stacksToRemove });
  }

  function calculateActorTotalDefense(actor) {
    if (!actor) return 0;
    const isNpc = actor.type === 'npc';
    const baseDefense = isNpc ? Number(actor.system?.defense) || 0 : 0;
    const armorDefense = getEquippedArmorDefense(actor);
    const shieldDefense = getActiveShieldDefense(actor);
    const modifier = Number(actor.system?.defenseModifier) || 0;
    return baseDefense + armorDefense + shieldDefense + modifier;
  }

  function calculateActorTotalMovement(actor) {
    if (!actor) return 0;
    return (Number(actor.system?.movement) || 0) + (Number(actor.system?.movementModifier) || 0) + getReflexMovementBonus(actor);
  }

  function calculateActorTotalResistance(actor, damageType) {
    if (!actor) return 0;
    const normalizedType = String(damageType ?? '').trim().toLowerCase();
    if (!normalizedType || normalizedType === 'healing') return 0;
    const baseValue = getResistanceBaseValue(actor, normalizedType);
    const modSource = actor.system?.resistanceMod && typeof actor.system.resistanceMod === 'object' && Object.keys(actor.system.resistanceMod).length
      ? actor.system.resistanceMod
      : actor.system?.resistances;
    const modifier = Number(modSource?.[normalizedType]) || 0;
    const directValue = actor.type === 'hazard' ? (Number(actor.system?.resistance?.[normalizedType]) || 0) : 0;
    return baseValue + modifier + directValue;
  }

  function escapeHtmlAttr(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  // ignoreDefense: for a damage source that's a secondary, separate-type bonus riding
  // along with a primary damage application that already accounted for Defense (e.g. a
  // weapon's own-type damage bonus is combined into its main roll, but a different-type
  // bonus like a flaming weapon's Fire damage needs its own button for Resistance
  // purposes) — Defense must only ever be subtracted once per attack, not once per button.
  function buildApplyEffectButton(amount, damageType, trackInfo = null, { ignoreDefense = false, showHalfButton = true } = {}) {
    const safeAmount = Math.max(0, Math.floor(Number(amount) || 0));
    if (safeAmount <= 0) return '';
    const type = String(damageType ?? 'healing').trim().toLowerCase();
    const isHealing = type === 'healing';
    const label = isHealing ? 'Apply Healing to Target' : 'Apply Damage to Target';
    const trackAttrs = (isHealing && trackInfo?.healer && trackInfo?.source)
      ? ` data-track-healing="true" data-heal-healer="${escapeHtmlAttr(trackInfo.healer)}" data-heal-source="${escapeHtmlAttr(trackInfo.source)}"`
      : '';
    const ignoreDefenseAttr = (!isHealing && ignoreDefense) ? ' data-apply-ignore-defense="true"' : '';
    const fullButton = `<button type="button" class="apply-effect-button" data-apply-effect data-apply-amount="${safeAmount}" data-apply-type="${type}"${ignoreDefenseAttr}${trackAttrs}>${label}</button>`;
    if (isHealing) return `<p>${fullButton}</p>`;
    const halfAmount = Math.floor(safeAmount / 2);
    // showHalfButton: false for weapon attacks, which have no "half damage on a
    // successful save" mechanic the way an area spell might — the button has nothing
    // meaningful to represent there.
    const halfButton = (showHalfButton && halfAmount > 0)
      ? ` <button type="button" class="apply-effect-button" data-apply-effect data-apply-amount="${safeAmount}" data-apply-type="${type}" data-apply-half="true"${ignoreDefenseAttr}>Apply Half Damage to Target</button>`
      : '';
    // A small damage-type selector lets the type be changed just for this specific
    // application (e.g. a spell whose description lets the caster pick a damage type at
    // cast time) without touching the item itself — changing it updates its sibling
    // button(s)' data-apply-type via the delegated handler bound on chat render below.
    // Only shown on the primary, actually-rolled damage — every caller passing
    // ignoreDefense:true is, by definition, a secondary/modifier bonus riding alongside
    // a primary roll (see buildApplyEffectButton's own doc comment above), and those
    // fixed bonus amounts/types aren't meant to be changed here.
    if (ignoreDefense) return `<p>${fullButton}${halfButton}</p>`;
    const typeOptionsHtml = resistanceTypeOptions
      .map((option) => `<option value="${option.value}"${option.value === type ? ' selected' : ''}>${option.label}</option>`)
      .join('');
    const typeSelector = `<select class="apply-effect-damage-type-select" title="Change the damage type applied by the button(s) to the right">${typeOptionsHtml}</select>`;
    return `<p class="apply-effect-damage-row">${typeSelector} ${fullButton}${halfButton}</p>`;
  }

  async function recordHealingTrackerEntry(actor, healer, source) {
    if (!actor || !healer || !source) return;
    const entries = Array.isArray(actor.system?.healing) ? foundry.utils.deepClone(actor.system.healing) : [];
    const existing = entries.find((entry) => String(entry?.healer ?? '').trim() === healer && String(entry?.source ?? '').trim() === source);
    if (existing) {
      existing.times = (Number(existing.times) || 0) + 1;
    } else {
      entries.push({ healer, source, times: 1 });
    }
    await actor.update({ 'system.healing': entries });
  }

  const DEFENSE_IGNORING_DAMAGE_TYPES = ['poison', 'psychic'];

  // Gives a purchased item to the buyer's inventory — stacking onto an existing item of
  // the same name/type if they already have one, otherwise creating a fresh copy (starting
  // unequipped, since the player should choose to equip it themselves).
  async function addPurchasedItemToInventory(actor, sourceItem, quantity) {
    const existing = [...(actor.items ?? [])].find((entry) => entry.type === sourceItem.type && entry.name === sourceItem.name);
    if (existing) {
      const currentQuantity = Math.max(0, Math.floor(Number(existing.system?.quantity) || 0));
      await existing.update({ 'system.quantity': currentQuantity + quantity });
      return existing;
    }
    const itemData = sourceItem.toObject();
    delete itemData._id;
    itemData.system = foundry.utils.mergeObject(itemData.system ?? {}, { quantity, equipped: false });
    const [created] = await actor.createEmbeddedDocuments('Item', [itemData]);
    return created;
  }

  // Executes a shop purchase: reduces the shop item's stock and confirms via chat, or
  // refunds the buyer and reports failure if stock isn't actually sufficient (e.g. two
  // players buying the last item at once). Only ever runs on the GM's client, since only
  // the GM is guaranteed write access to a shop actor players merely have Observer on.
  async function processShopPurchase(request) {
    const shop = game.actors.get(request.shopId);
    const item = shop?.items.get(request.itemId);
    const buyer = game.actors.get(request.buyerId);
    if (!shop || !item) return;

    const availableQuantity = Math.max(0, Math.floor(Number(item.system?.quantity) || 0));
    if (availableQuantity < request.quantity) {
      if (buyer) {
        const buyerCopper = currencyToCopper(buyer.system?.currency);
        await buyer.update({ 'system.currency': copperToCurrency(buyerCopper + request.totalPriceCopper) });
        // The buyer's own client optimistically added this item already — reverse that
        // too, since the purchase didn't actually go through.
        const heldItem = [...(buyer.items ?? [])].find((entry) => entry.type === item.type && entry.name === item.name);
        if (heldItem) {
          const heldQuantity = Math.max(0, Math.floor(Number(heldItem.system?.quantity) || 0));
          const remaining = heldQuantity - request.quantity;
          if (remaining > 0) {
            await heldItem.update({ 'system.quantity': remaining });
          } else {
            await buyer.deleteEmbeddedDocuments('Item', [heldItem.id]);
          }
        }
      }
      await ChatMessage.create({
        content: buildStatusChatCard({
          icon: 'icons/svg/hazard.svg',
          title: 'Purchase Failed',
          bodyHtml: `<p>${request.buyerName} tried to buy ${request.quantity} × ${item.name} from ${shop.name}, but there wasn't enough stock (${availableQuantity} available). Currency has been refunded.</p>`
        })
      });
      return;
    }

    await item.update({ 'system.quantity': availableQuantity - request.quantity });

    const price = copperToCurrency(request.totalPriceCopper);
    const priceLabel = [
      price.gold ? `${price.gold}g` : null,
      price.silver ? `${price.silver}s` : null,
      price.copper ? `${price.copper}c` : null
    ].filter(Boolean).join(' ') || '0c';

    await ChatMessage.create({
      content: buildStatusChatCard({
        icon: item.img || 'icons/svg/item-bag.svg',
        title: 'Purchase',
        bodyHtml: `<p>${request.buyerName} bought ${request.quantity} × ${item.name} from ${shop.name} for ${priceLabel}.</p>`
      })
    });
  }

  // Takes an item from a Group's shared inventory and gives it to the recipient's own
  // character — the whole transaction runs here (rather than the recipient optimistically
  // adding it locally the way Shop purchases do) since only the GM is guaranteed write
  // access to the Group actor a mere Observer might be looking at, keeping this simpler
  // with no rollback case to handle.
  async function processGroupItemTake(request) {
    const group = game.actors.get(request.groupId);
    const item = group?.items.get(request.itemId);
    const recipient = game.actors.get(request.recipientId);
    if (!group || !item || !recipient) return;

    const availableQuantity = Math.max(0, Math.floor(Number(item.system?.quantity) || 0));
    if (availableQuantity < request.quantity) {
      await ChatMessage.create({
        content: buildStatusChatCard({
          icon: 'icons/svg/hazard.svg',
          title: 'Take Failed',
          bodyHtml: `<p>${request.recipientName} tried to take ${item.name} from ${group.name}, but it's no longer available.</p>`
        })
      });
      return;
    }

    const remaining = availableQuantity - request.quantity;
    if (remaining > 0) {
      await item.update({ 'system.quantity': remaining });
    } else {
      await group.deleteEmbeddedDocuments('Item', [item.id]);
    }

    await addPurchasedItemToInventory(recipient, item, request.quantity);

    await ChatMessage.create({
      content: buildStatusChatCard({
        icon: item.img || 'icons/svg/item-bag.svg',
        title: 'Item Taken',
        bodyHtml: `<p>${request.recipientName} took ${request.quantity} × ${item.name} from ${group.name}.</p>`
      })
    });
  }

  // Shared by the character sheet's own Rest buttons and the Group sheet's "force all
  // members to rest" buttons, so both stay in sync with exactly the same logic.
  async function performActorRest(actor, restType) {
    const level = Math.max(1, Math.min(20, Number(actor.system.level) || 1));
    const healthMax = calculateHealthMax(actor);
    const currentHealth = Math.max(0, Number(actor.system.health?.value) || 0);
    const resource = actor.system.resource ?? {};
    const currentResource = Math.max(0, Number(resource.value) || 0);
    const resourceType = String(resource.type ?? 'resource').replace(/^./, (character) => character.toUpperCase());
    const healingEntries = Array.isArray(actor.system.healing) ? actor.system.healing : [];
    const updates = {};
    let bodyHtml = '';
    let subtitle = '';
    let messageRolls = [];

    if (restType === 'short') {
      const diceCount = level >= 17 ? 16 : level >= 13 ? 8 : level >= 9 ? 4 : level >= 5 ? 2 : 1;
      const baseHealth = Math.max(1, Number(actor.system.baseHealth) || 1);
      const formula = `${diceCount}d${baseHealth}`;
      const roll = await new Roll(formula).evaluate();
      messageRolls = [roll];
      const nextHealth = Math.min(healthMax, currentHealth + roll.total);
      updates['system.health.value'] = nextHealth;
      subtitle = 'Short Rest';
      bodyHtml = `
        <p><strong>Healing:</strong> ${roll.total} (${formula})</p>
        <p>Health: ${currentHealth} → ${nextHealth} / ${healthMax}</p>
      `;
    } else {
      updates['system.health.value'] = healthMax;
      updates['system.resource.value'] = 0;
      updates['system.healing'] = [];
      subtitle = 'Long Rest';
      bodyHtml = `
        <p>Health: ${currentHealth} → ${healthMax} / ${healthMax}</p>
        <p>${resourceType}: ${currentResource} → 0</p>
      `;
    }

    await actor.update(updates);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: buildDescriptionChatCard({
        actor,
        title: subtitle,
        bodyHtml
      }),
      rolls: messageRolls
    });
  }

  async function promptScarRoll(actor) {
    if (!actor) return;
    const chosen = await new Promise((resolve) => {
      new Dialog({
        title: `Scar Roll: ${actor.name}`,
        content: `
          <div class="d100-system">
            <form>
              <div class="form-group">
                <label><input type="checkbox" name="criticalHit" /> Damage was from a Critical Hit (+1)</label>
              </div>
              <div class="form-group">
                <label><input type="checkbox" name="monstrous" /> Attacker was Monstrous (+1)</label>
              </div>
              <div class="form-group">
                <label><input type="checkbox" name="higherLevel" /> Attacker was 2+ levels higher than ${actor.name} (+1)</label>
              </div>
            </form>
          </div>
        `,
        buttons: {
          roll: {
            label: 'Roll d10',
            callback: (dialogHtml) => {
              const root = dialogHtml?.[0] ?? dialogHtml;
              const form = root?.querySelector ? root.querySelector('form') : root;
              const formData = new foundry.applications.ux.FormDataExtended(form);
              resolve(formData.object);
            }
          }
        },
        default: 'roll',
        close: () => resolve(null)
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });

    if (!chosen) return;

    const criticalHit = !!chosen.criticalHit;
    const monstrous = !!chosen.monstrous;
    const higherLevel = !!chosen.higherLevel;
    const modifier = (criticalHit ? 1 : 0) + (monstrous ? 1 : 0) + (higherLevel ? 1 : 0);

    const roll = await new Roll('1d10').evaluate();
    const total = roll.total + modifier;
    const gainsScar = total >= 10;
    const modifierLabels = [
      criticalHit ? 'Critical Hit' : null,
      monstrous ? 'Monstrous' : null,
      higherLevel ? 'Higher Level' : null
    ].filter(Boolean);

    let scarNote = '';
    if (gainsScar) {
      const toughness = Number(actor.system.attributes?.toughness) || 1;
      const level = Number(actor.system.level) || 1;
      const scarBonusLevels = [5, 9, 13, 17];
      const maxScars = 1 + toughness + scarBonusLevels.filter((value) => value <= level).length;
      const currentScars = Math.min(maxScars, Math.max(0, Number(actor.system.scars) || 0));
      const newScars = Math.min(maxScars, currentScars + 1);
      if (newScars > currentScars) {
        await actor.update({ 'system.scars': newScars });
        scarNote = `<p><strong>${actor.name}</strong> gains a Scar (${newScars} / ${maxScars}).</p>`;
      } else {
        scarNote = `<p><strong>${actor.name}</strong> would gain a Scar, but is already at the maximum (${maxScars}).</p>`;
      }
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="d100-chat-card">
          <div class="d100-chat-card-header">
            <img src="${actor.img || 'icons/svg/mystery-man.svg'}" alt="${actor.name}" />
            <div class="d100-chat-card-header-text">
              <span class="d100-chat-card-title">Scar Roll</span>
              <span class="d100-chat-card-subtitle">${actor.name} · While Dying</span>
            </div>
          </div>
          <div class="d100-chat-card-body">
            <p class="d100-chat-card-breakdown">Roll: ${roll.total}${modifier ? ` + ${modifier} (${modifierLabels.join(', ')})` : ''} = <strong>${total}</strong> (10+ gains a Scar)</p>
            <div class="d100-chat-card-result ${gainsScar ? 'outcome-failure' : 'outcome-success'}">
              <span class="d100-chat-card-roll-total">${total}</span>
              <span class="d100-chat-card-outcome-label">${gainsScar ? 'Scar Gained' : 'No Scar'}</span>
            </div>
            ${scarNote ? `<div class="d100-chat-card-text">${scarNote}</div>` : ''}
          </div>
        </div>
      `,
      rolls: [roll]
    });
  }

  function getConcentrationDamageThreshold(level) {
    const normalizedLevel = Math.max(1, Math.floor(Number(level) || 1));
    if (normalizedLevel >= 17) return 48;
    if (normalizedLevel >= 13) return 36;
    if (normalizedLevel >= 9) return 24;
    if (normalizedLevel >= 5) return 12;
    return 6;
  }

  async function promptConcentrationCheck(actor, damageAmount) {
    if (!actor?.isOwner) return;
    const weaponMagicSkillKeys = ['light_weapons', 'heavy_weapons', 'ranged_weapons', 'special_weapons', 'magic_weapons', 'cosmic_magic', 'druidic_magic', 'elemental_magic', 'light_magic', 'shadow_magic'];
    const skillOptions = weaponMagicSkillKeys
      .map((key) => `<option value="${key}">${skillLabels[key] ?? key}</option>`)
      .join('');

    // Songs/Swords a Condition grants are a guaranteed, automatic contribution to the
    // roll, not just a pre-filled suggestion — these fields default to 0 (an additional,
    // voluntary amount on top) rather than the Condition's own value.
    const conditionBonus = calculateConditionOwnRollBonus(actor);

    const chosen = await new Promise((resolve) => {
      new Dialog({
        title: `Concentration Check: ${actor.name}`,
        content: `
          <div class="d100-system">
            <p>${actor.name} took ${damageAmount} damage while Concentrating and must succeed a Toughness Check using a Weapon or Magic Skill to maintain it.</p>
            <form>
              <div class="form-group">
                <label>Skill</label>
                <select name="skill">${skillOptions}</select>
              </div>
              <div class="form-group">
                <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                <input type="number" name="songs" value="0" min="0" />
              </div>
              <div class="form-group">
                <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                <input type="number" name="swords" value="0" min="0" />
              </div>
            </form>
          </div>
        `,
        buttons: {
          roll: {
            label: 'Roll d100',
            callback: (dialogHtml) => {
              const root = dialogHtml?.[0] ?? dialogHtml;
              const form = root?.querySelector ? root.querySelector('form') : root;
              const formData = new foundry.applications.ux.FormDataExtended(form);
              resolve(formData.object);
            }
          }
        },
        default: 'roll',
        close: () => resolve(null)
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });

    if (!chosen) return;

    const skillKey = chosen.skill;
    const songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
    const swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
    const attributeValue = Number(actor.system?.attributes?.toughness) || 0;
    const skillValue = Number(actor.system?.skills?.[skillKey]) || 0;
    const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songs - swords));
    const roll = await new Roll('1d100').evaluate();
    const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
    const succeeded = degreeInfo.type === 'success' || degreeInfo.type === 'critical-success';

    if (!succeeded) {
      await removeConditionStacks(actor, 'concentration', null);
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: buildCheckChatCard({
        actor,
        title: 'Concentration Check',
        subtitle: `Toughness + ${skillLabels[skillKey] ?? skillKey}`,
        breakdown: `After taking ${damageAmount} damage · TN ${targetNumber} (${attributeValue}×10 + ${skillValue} + ${songs} Songs - ${swords} Swords)<br>${succeeded ? 'Concentration is maintained.' : '<strong>Concentration is lost.</strong>'}`,
        roll,
        degreeInfo
      }),
      rolls: [roll]
    });
  }

  async function applyEffectToActor(actor, amount, damageType, { half = false, ignoreDefense = false } = {}) {
    const isHealing = damageType === 'healing';
    const health = actor.system?.health ?? {};
    const currentValue = Number(health.value) || 0;
    const maxValue = Number(health.max) || 0;
    let finalAmount = Math.max(0, Math.floor(Number(amount) || 0));
    let defenseApplied = 0;
    let resistanceApplied = 0;

    if (!isHealing) {
      if (half) finalAmount = Math.floor(finalAmount / 2);
      if (finalAmount > 0) finalAmount += calculateConditionIncomingDamageBonus(actor);
      const normalizedType = String(damageType ?? '').trim().toLowerCase();
      // ignoreDefense covers two cases, both meaning "don't subtract Defense here": a
      // specific *source* of damage that always bypasses Defense regardless of type (e.g.
      // the Bleeding/Burning conditions' own damage-over-time — without changing how that
      // damage type behaves everywhere else; a sword attack dealing the same "slashing"
      // type should still be reduced by Defense normally), and a secondary damage-type
      // button riding alongside a primary application that already subtracted Defense
      // once for the same attack (e.g. a flaming weapon's separate Fire-damage button,
      // after its main Slashing button already applied Defense). Distinct from
      // DEFENSE_IGNORING_DAMAGE_TYPES below, which is keyed by damage type itself.
      defenseApplied = (ignoreDefense || DEFENSE_IGNORING_DAMAGE_TYPES.includes(normalizedType)) ? 0 : Math.max(0, calculateActorTotalDefense(actor));
      resistanceApplied = Math.max(0, calculateActorTotalResistance(actor, damageType));
      finalAmount = Math.max(0, finalAmount - defenseApplied - resistanceApplied);
    }

    const newValue = isHealing
      ? Math.min(maxValue, currentValue + finalAmount)
      : Math.max(0, currentValue - finalAmount);

    await actor.update({ 'system.health.value': newValue });

    const triggersScarRoll = !isHealing && finalAmount > 0 && (currentValue <= 0 || newValue <= 0) && actor.type === 'character';
    if (triggersScarRoll) {
      // Whoever actually applied the damage (often the GM) sees the prompt locally if
      // they also own the actor. Broadcast to every other connected client too, so the
      // controlling player gets their own prompt rather than only the GM seeing it.
      if (actor.isOwner) {
        await promptScarRoll(actor);
      }
      const owningUserIds = game.users.filter((u) => actor.testUserPermission(u, 'OWNER')).map((u) => u.id);
      await sendD100Relay('promptScarRoll', { actorId: actor.id }, owningUserIds);
    }

    if (!isHealing && finalAmount > 0 && actor.isOwner) {
      const isConcentrating = getActorActiveConditions(actor).some((entry) => entry.key === 'concentration');
      if (isConcentrating) {
        const threshold = getConcentrationDamageThreshold(actor.system?.level);
        if (finalAmount >= threshold) {
          promptConcentrationCheck(actor, finalAmount);
        }
      }
    }

    return { finalAmount, defenseApplied, resistanceApplied, newValue, maxValue, isHealing, half: !isHealing && half };
  }

  // Resolves the correct Actor for a relay payload describing a target. Prefers
  // sceneId+tokenId (the token's own, possibly-synthetic actor — critical for an
  // *unlinked* token, where token.actor is a merge of the base Actor with that specific
  // token's own ActorDelta overrides, e.g. its own independent Health, distinct from the
  // base Actor's and from every other token using that same Actor as a template) over a
  // bare actorId (which only resolves the shared base Actor, and would silently write to
  // the wrong place for an unlinked token).
  function resolveActorFromTargetRef({ sceneId, tokenId, actorId }) {
    if (sceneId && tokenId) {
      const scene = game.scenes.get(sceneId);
      const tokenDocument = scene?.tokens.get(tokenId);
      if (tokenDocument?.actor) return tokenDocument.actor;
    }
    return actorId ? game.actors.get(actorId) : null;
  }

  // The actual work behind an "Apply Damage/Healing to Target" button click, taking
  // plain data (a target reference rather than an Actor instance) so it can run either
  // directly on the clicking player's own client, or on the GM's client via a relay when
  // the player doesn't own the target actor and so has no permission to write its Health.
  async function processApplyEffect({ actorId, sceneId, tokenId, amount, damageType, half, ignoreDefense, trackHealing, healHealer, healSource }) {
    const actor = resolveActorFromTargetRef({ sceneId, tokenId, actorId });
    if (!actor) return;
    const result = await applyEffectToActor(actor, amount, damageType, { half, ignoreDefense });
    const verb = result.isHealing ? 'is healed for' : 'takes';
    const sourceAmountNote = result.half ? `${Math.floor(amount / 2)} (half of ${amount})` : `${amount}`;
    const reductionNote = !result.isHealing && (result.defenseApplied || result.resistanceApplied)
      ? ` (${sourceAmountNote} reduced by ${result.defenseApplied} Defense and ${result.resistanceApplied} Resistance)`
      : '';
    let trackerNote = '';
    if (trackHealing && result.isHealing && result.finalAmount > 0) {
      await recordHealingTrackerEntry(actor, healHealer, healSource);
      trackerNote = `<p><em>${actor.name}'s Healing Tracker updated (${healHealer} — ${healSource}).</em></p>`;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: buildDescriptionChatCard({
        actor,
        title: result.isHealing ? 'Healing Applied' : 'Damage Applied',
        subtitle: result.isHealing ? undefined : getResistanceTypeLabel(damageType),
        bodyHtml: `<p>${verb} <strong>${result.finalAmount}</strong> ${result.isHealing ? 'healing' : `${getResistanceTypeLabel(damageType)} damage`}${reductionNote}.</p><p>Health: ${result.newValue} / ${result.maxValue}</p>${trackerNote}`
      })
    });
  }

  // The actual work behind "Apply Effects to Selected Tokens" (an item/spell's own
  // Active Effects, e.g. a buff or debuff defined on it) — see processApplyEffect above
  // for why this takes a target reference rather than an Actor instance.
  async function processApplyItemEffects({ actorId, sceneId, tokenId, effectsData }) {
    const actor = resolveActorFromTargetRef({ sceneId, tokenId, actorId });
    if (!actor || !effectsData?.length) return;
    await actor.createEmbeddedDocuments('ActiveEffect', effectsData);
  }

  // Critical Success threshold (in Degrees of Success) scales with level: 4 at level 1,
  // rising by 1 at levels 5, 9, 13 and 17 (so 4 / 5 / 6 / 7 / 8 across those bands).
  function getCriticalSuccessThreshold(actor) {
    const level = Math.max(1, Math.floor(Number(actor?.system?.level) || 1));
    return 4 + Math.floor((level - 1) / 4);
  }

  // Player characters with Reflex 6+ get a bonus to Movement: +1 at level 1, rising by
  // 1 at levels 5, 9, 13 and 17 (so +1 / +2 / +3 / +4 / +5 across those bands).
  function getReflexMovementBonus(actor) {
    if (actor?.type !== 'character') return 0;
    const reflex = Number(actor?.system?.attributes?.reflex) || 0;
    if (reflex < 6) return 0;
    const level = Math.max(1, Math.floor(Number(actor?.system?.level) || 1));
    return 1 + Math.floor((level - 1) / 4);
  }

  // Player characters need a minimum Strength to equip heavier armor weight classes:
  // below 4 only Cloth, 4+ unlocks Light, 5+ Medium, 6+ Heavy.
  const ARMOR_WEIGHT_MIN_STRENGTH = { cloth: 0, light: 4, medium: 5, heavy: 6 };
  const ARMOR_WEIGHT_LABELS = { cloth: 'Cloth', light: 'Light', medium: 'Medium', heavy: 'Heavy' };
  function canActorWearArmorWeight(actor, weight) {
    if (actor?.type !== 'character') return true;
    const minStrength = ARMOR_WEIGHT_MIN_STRENGTH[String(weight ?? 'cloth').trim().toLowerCase()] ?? 0;
    const strength = Number(actor?.system?.attributes?.strength) || 0;
    return strength >= minStrength;
  }

  function getDegreeInfo(roll, targetNumber, actor = null) {
    if (roll === 1) {
      return {
        type: 'critical-success',
        degrees: 0,
        label: 'Critical Success'
      };
    }

    if (roll === 100) {
      return {
        type: 'critical-failure',
        degrees: 0,
        label: 'Critical Failure'
      };
    }

    if (roll <= targetNumber) {
      const delta = targetNumber - roll;
      const degrees = Math.floor(delta / 10);
      if (degrees >= getCriticalSuccessThreshold(actor)) {
        return {
          type: 'critical-success',
          degrees,
          label: `Critical Success (${degrees} Degrees)`
        };
      }
      return {
        type: 'success',
        degrees,
        label: degrees === 0 ? 'Success' : `${degrees} Degree${degrees === 1 ? '' : 's'} of Success`
      };
    }

    const delta = roll - targetNumber;
    const degrees = Math.floor(delta / 10);
    return {
      type: 'failure',
      degrees,
      label: degrees === 0 ? 'Failure' : `${degrees} Degree${degrees === 1 ? '' : 's'} of Failure`
    };
  }

  function buildCheckChatCard({ actor, title, subtitle, breakdown, roll, degreeInfo, extraBodyHtml }) {
    const img = actor?.img || 'icons/svg/mystery-man.svg';
    const name = actor?.name || 'Unknown';
    return `
      <div class="d100-chat-card">
        <div class="d100-chat-card-header">
          <img src="${img}" alt="${name}" />
          <div class="d100-chat-card-header-text">
            <span class="d100-chat-card-title">${title}</span>
            <span class="d100-chat-card-subtitle">${name}${subtitle ? ` · ${subtitle}` : ''}</span>
          </div>
        </div>
        <div class="d100-chat-card-body">
          ${breakdown ? `<p class="d100-chat-card-breakdown">${breakdown}</p>` : ''}
          <div class="d100-chat-card-result outcome-${degreeInfo.type}">
            <span class="d100-chat-card-roll-total">${roll.total}</span>
            <span class="d100-chat-card-outcome-label">${degreeInfo.label}</span>
          </div>
          ${extraBodyHtml || ''}
        </div>
      </div>
    `;
  }

  function buildDescriptionChatCard({ actor, title, subtitle, bodyHtml, footerHtml }) {
    const img = actor?.img || 'icons/svg/mystery-man.svg';
    const name = actor?.name || 'Unknown';
    return `
      <div class="d100-chat-card">
        <div class="d100-chat-card-header">
          <img src="${img}" alt="${name}" />
          <div class="d100-chat-card-header-text">
            <span class="d100-chat-card-title">${title}</span>
            ${subtitle || name ? `<span class="d100-chat-card-subtitle">${[name, subtitle].filter(Boolean).join(' · ')}</span>` : ''}
          </div>
        </div>
        ${bodyHtml ? `<div class="d100-chat-card-body"><div class="d100-chat-card-text">${bodyHtml}</div></div>` : ''}
        ${footerHtml ? `<div class="d100-chat-card-footer">${footerHtml}</div>` : ''}
      </div>
    `;
  }

  // Right-click a sheet section header: shows its contents in a dialog with a Send to Chat button.
  function showSectionInfoDialog({ actor, title, subtitle, bodyHtml }) {
    const dialog = new Dialog({
      title,
      content: `<div class="d100-system section-info-dialog">${bodyHtml}</div>`,
      buttons: {
        chat: {
          icon: '<i class="fas fa-comment"></i>',
          label: 'Send to Chat',
          callback: async () => {
            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor }),
              content: buildDescriptionChatCard({ actor, title, subtitle, bodyHtml })
            });
          }
        },
        close: { label: 'Close' }
      },
      default: 'close'
    });
    const hookId = Hooks.on('renderDialog', (app, html) => {
      if (app !== dialog) return;
      Hooks.off('renderDialog', hookId);
      const el = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : dialog.element?.[0];
      if (el) bindInlineEffectButtons(el);
    });
    dialog.render(true, { width: 420 });
  }

  // Large preview of an actor's portrait (outside Edit Mode, where clicking it no longer opens the
  // file picker) with a Send to Chat button, like the portrait pop-outs in other systems.
  function showPortraitPreview(actor) {
    const src = actor?.img;
    if (!src) return;
    const name = escapeHtmlAttr(actor.name ?? '');
    const dialog = new Dialog({
      title: actor.name ?? 'Portrait',
      content: `<div class="d100-system portrait-preview-dialog"><img src="${escapeHtmlAttr(src)}" alt="${name}" /></div>`,
      buttons: {
        chat: {
          icon: '<i class="fas fa-comment"></i>',
          label: 'Send to Chat',
          callback: async () => {
            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor }),
              content: `
                <div class="d100-chat-card d100-chat-portrait">
                  <div class="d100-chat-card-header"><div class="d100-chat-card-header-text"><span class="d100-chat-card-title">${name}</span></div></div>
                  <div class="d100-chat-card-body"><img class="d100-chat-portrait-img" src="${escapeHtmlAttr(src)}" alt="${name}" /></div>
                </div>`
            });
          }
        },
        close: { label: 'Close' }
      },
      default: 'close'
    });
    dialog.render(true, { width: 520 });
  }

  function buildFeatureListHtml(features) {
    if (!features.length) return '<p>Nothing available at this level.</p>';
    return features.map((f) => `
      <div class="section-info-feature">
        <h4>Level ${f.level}: ${escapeHtmlAttr(f.title || 'Feature')} <small>${f.actionTypeLabel ?? ''}</small></h4>
        <div>${renderChatText(f.text, null)}</div>
        ${f.resourceGain ? `<p><em>Gain ${f.resourceGain}</em></p>` : ''}${f.resourceLoss ? `<p><em>Lose ${f.resourceLoss}</em></p>` : ''}
        ${f.hasArea ? `<p><em>${f.areaLabel}</em></p>` : ''}
      </div>
    `).join('');
  }

  function buildStatusChatCard({ icon = 'icons/svg/upgrade.svg', title, bodyHtml }) {
    return `
      <div class="d100-chat-card d100-chat-card-status">
        <div class="d100-chat-card-header">
          <img src="${icon}" alt="${title}" />
          <div class="d100-chat-card-header-text">
            <span class="d100-chat-card-title">${title}</span>
          </div>
        </div>
        <div class="d100-chat-card-body"><div class="d100-chat-card-text">${bodyHtml}</div></div>
      </div>
    `;
  }

  async function processStartOfTurnConditions(actor) {
    if (!actor) return;
    for (const { key, def, stacks } of getActorActiveConditions(actor)) {
      if (def.dot) {
        const formula = `${stacks}${def.dot.die}`;
        const roll = await new Roll(formula).evaluate();
        const result = await applyEffectToActor(actor, roll.total, def.dot.damageType, { ignoreDefense: !!def.dot.ignoreDefense });
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildDescriptionChatCard({
            actor,
            title: def.label,
            subtitle: `${roll.total} rolled (${formula})`,
            bodyHtml: `<p>Takes <strong>${result.finalAmount}</strong> ${getResistanceTypeLabel(def.dot.damageType)} damage.</p><p>Health: ${result.newValue} / ${result.maxValue}</p>`
          }),
          rolls: [roll]
        });
      }
    }
  }

  async function processEndOfTurnConditions(actor) {
    if (!actor) return;
    for (const { key, def, stacks } of getActorActiveConditions(actor)) {
      if (!def.endOfTurnSave) continue;
      const saveDef = def.endOfTurnSave;

      if (key === 'dazed') {
        await removeConditionStacks(actor, key, 1);
      }

      const attributeKey = saveDef.attribute;
      if (!attributeKey) {
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildDescriptionChatCard({
            actor,
            title: def.label,
            subtitle: `${saveDef.label ?? 'Save'} required`,
            bodyHtml: `<p>May attempt a ${saveDef.label ?? 'Save'} to end this condition (DM adjudicates the roll).</p>`
          })
        });
        continue;
      }

      const attributeValue = Number(actor.system?.attributes?.[attributeKey]) || 0;
      const targetNumber = Math.max(1, Math.min(100, attributeValue * 10));
      const roll = await new Roll('1d100').evaluate();
      const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
      const succeeded = degreeInfo.type === 'success' || degreeInfo.type === 'critical-success';

      let outcomeNote = '';
      if (succeeded) {
        if (saveDef.removesAll) {
          await removeConditionStacks(actor, key, null);
          outcomeNote = `removes all stacks of <strong>${def.label}</strong>`;
        } else if (saveDef.removeByDegrees) {
          const toRemove = 1 + (degreeInfo.degrees || 0);
          await removeConditionStacks(actor, key, toRemove);
          outcomeNote = `removes ${toRemove} stack(s) of <strong>${def.label}</strong>`;
        } else {
          await removeConditionStacks(actor, key, 1);
          outcomeNote = `removes 1 stack of <strong>${def.label}</strong>`;
        }
      } else {
        outcomeNote = `does not remove <strong>${def.label}</strong>`;
      }

      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: buildCheckChatCard({
          actor,
          title: 'End-of-Turn Save',
          subtitle: `${attributeLabels[attributeKey] ?? attributeKey} vs ${def.label}`,
          breakdown: `TN ${targetNumber}<br>${succeeded ? 'Success' : 'Failure'} — ${outcomeNote}.`,
          roll,
          degreeInfo
        }),
        rolls: [roll]
      });
    }
  }


  // system.health.modifier is a directly player-editable field on the sheet (the small
  // "Modifier" input next to Health) — an Active Effect targeting it would display as
  // part of that same input, and risks being permanently "baked in" if the sheet is
  // saved while the effect is active. system.health.effectBonus is a separate,
  // sheet-invisible field meant specifically for Active Effects to target instead (via
  // "Add" mode), so a temporary Max Health boost/penalty from an effect can never
  // overwrite or merge into whatever the player has manually set in Modifier.
  function calculateHealthMax(actor) {
    const system = actor?.system ?? {};
    const effectBonus = Number(system.health?.effectBonus) || 0;
    if (actor?.type === 'npc' || actor?.type === 'hazard') {
      return Math.max(0, (Number(system.health?.max) || 0) + (Number(system.health?.modifier) || 0) + effectBonus);
    }
    const level = Math.max(1, Number(system.level) || 1);
    const baseHealth = Number(system.baseHealth) || 0;
    const toughness = Number(system.attributes?.toughness) || 0;
    const modifier = Number(system.health?.modifier) || 0;
    const toughnessBonus = toughness >= 6 ? 2 : 0;

    let maxHealth = baseHealth + toughness + toughnessBonus;
    if (level > 1) {
      const growthPerLevel = Math.floor(baseHealth / 2) + toughnessBonus;
      maxHealth += (level - 1) * growthPerLevel;
    }

    return Math.max(0, maxHealth + modifier + effectBonus);
  }

  class D100Actor extends Actor {
    prepareDerivedData() {
      super.prepareDerivedData();
      if (!this.system) return;

      if (this.system.health && typeof this.system.health === 'object') {
        this.system.health.max = calculateHealthMax(this);
      }

      if (this.system.resource && typeof this.system.resource === 'object') {
        // resource.modifier is the player-editable Modifier input; resource.effectBonus
        // is the separate, sheet-invisible field Active Effects should target instead,
        // for the same "avoid getting baked into a manually-editable field" reason as
        // health.effectBonus above.
        const resourceModifier = Number(this.system.resource.modifier) || 0;
        const resourceEffectBonus = Number(this.system.resource.effectBonus) || 0;
        this.system.resource.max = Math.max(0, (Number(this.system.level) || 1) * 5 + resourceModifier + resourceEffectBonus);
      }
    }
  }

  class D100Combat extends Combat {
    _isNpcTurn(combatant) {
      return combatant?.actor?.type === 'npc';
    }

    getTurnAllowance(combatant) {
      if (!this._isNpcTurn(combatant)) return 1;
      return Math.max(1, Math.floor(Number(combatant.actor?.system?.turnsPerRound) || 1));
    }

    _getCompletedTurnCounts() {
      const storedRound = Number(this.flags?.['d100-system']?.completedTurnRound);
      if (!Number.isFinite(storedRound) || storedRound !== Number(this.round)) return {};
      const storedCounts = this.flags?.['d100-system']?.completedTurnCounts;
      return storedCounts && typeof storedCounts === 'object'
        ? Object.fromEntries(Object.entries(storedCounts).map(([id, value]) => [id, Math.max(0, Number(value) || 0)]))
        : {};
    }

    _getUnactedTurns(completedTurnCounts = {}) {
      return this.turns.filter((combatant) => !combatant.defeated
        && (Number(completedTurnCounts[combatant.id]) || 0) < this.getTurnAllowance(combatant));
    }

    _getSelectableTurns(currentCombatant, completedTurnCounts = {}) {
      const unactedTurns = this._getUnactedTurns(completedTurnCounts)
        .filter((combatant) => combatant.id !== currentCombatant?.id);
      if (!currentCombatant || !unactedTurns.length) return unactedTurns;

      const oppositeSideIsNpc = !this._isNpcTurn(currentCombatant);
      const oppositeSideTurns = unactedTurns.filter((combatant) => this._isNpcTurn(combatant) === oppositeSideIsNpc);
      return oppositeSideTurns.length ? oppositeSideTurns : unactedTurns;
    }

    getEligibleNextCombatantIds() {
      const activeTurns = this.turns.filter((combatant) => !combatant.defeated);
      const combatStarted = !!this.flags?.['d100-system']?.combatStarted;
      if (!combatStarted) return activeTurns.map((combatant) => combatant.id);

      const completedTurnCounts = this._getCompletedTurnCounts();
      if (this.combatant) {
        completedTurnCounts[this.combatant.id] = (Number(completedTurnCounts[this.combatant.id]) || 0) + 1;
      }
      const lastTurnWasNpc = this.flags?.['d100-system']?.lastTurnWasNpc;
      const unactedTurns = this._getUnactedTurns(completedTurnCounts)
        .filter((combatant) => combatant.id !== this.combatant?.id);
      const oppositeSideTurns = typeof lastTurnWasNpc === 'boolean'
        ? unactedTurns.filter((combatant) => this._isNpcTurn(combatant) !== lastTurnWasNpc)
        : [];
      const selectableTurns = oppositeSideTurns.length ? oppositeSideTurns : unactedTurns;
      return selectableTurns.map((combatant) => combatant.id);
    }

    getUnactedCombatantIds() {
      const completedTurnCounts = this._getCompletedTurnCounts();
      if (this.flags?.['d100-system']?.combatStarted && this.combatant) {
        completedTurnCounts[this.combatant.id] = (Number(completedTurnCounts[this.combatant.id]) || 0) + 1;
      }
      return this._getUnactedTurns(completedTurnCounts).map((combatant) => combatant.id);
    }

    getRemainingTurnCount(combatant, includeActiveTurn = true) {
      if (!combatant) return 0;
      const completed = Number(this._getCompletedTurnCounts()[combatant.id]) || 0;
      const activeTurn = includeActiveTurn && this.flags?.['d100-system']?.combatStarted && this.combatant?.id === combatant.id ? 1 : 0;
      return Math.max(0, this.getTurnAllowance(combatant) - completed - activeTurn);
    }

    async _advanceNpcActionRecharge(combatant) {
      if (!this._isNpcTurn(combatant)) return;
      const actions = combatant.actor.items.filter((item) => item.type === 'npcAction' && item.flags?.['d100-system']?.recharging);
      for (const action of actions) {
        const recharge = Math.max(0, Math.floor(Number(action.system?.recharge) || 0));
        if (!recharge) continue;
        const progress = Math.max(0, Math.floor(Number(action.flags?.['d100-system']?.rechargeProgress) || 0));
        const nextProgress = Math.min(recharge, progress + 1);
        await action.update({
          'flags.d100-system.rechargeProgress': nextProgress,
          'flags.d100-system.recharging': nextProgress < recharge
        });
      }
    }

    async selectCombatantTurn(nextCombatantId) {
      const turns = this.turns.filter((combatant) => !combatant.defeated);
      if (!turns.length) return this;

      if (!this.getEligibleNextCombatantIds().includes(nextCombatantId)) return this;

      await this._advanceNpcActionRecharge(this.combatants.get(nextCombatantId));
      const documentTurn = this.turns.findIndex((combatant) => combatant.id === nextCombatantId);
      return this.update({
        turn: documentTurn,
        'flags.d100-system.combatStarted': true,
        'flags.d100-system.lastTurnWasNpc': this._isNpcTurn(this.combatants.get(nextCombatantId))
      });
    }

    async completeActiveTurn() {
      const activeTurns = this.turns.filter((combatant) => !combatant.defeated);
      const currentCombatant = this.combatant;
      if (!currentCombatant || !activeTurns.some((combatant) => combatant.id === currentCombatant.id)) return this;

      if (this._isNpcTurn(currentCombatant) && currentCombatant.actor.system?.auraActions) {
        const auraActionLimit = Math.max(0, Math.floor(Number(currentCombatant.actor.system?.auraActionCount) || 0));
        const availableAuraActions = currentCombatant.actor.items
          .filter((item) => item.type === 'npcAction' && item.system?.auraAction && !item.flags?.['d100-system']?.recharging)
          .slice(0, auraActionLimit);
        if (availableAuraActions.length) {
          const randomAction = availableAuraActions[Math.floor(Math.random() * availableAuraActions.length)];
          await executeNpcAction(currentCombatant.actor, randomAction, { automaticAura: true });
        }
      }

      const completedTurnCounts = this._getCompletedTurnCounts();
      completedTurnCounts[currentCombatant.id] = (Number(completedTurnCounts[currentCombatant.id]) || 0) + 1;
      const roundIsComplete = activeTurns.every((combatant) => (Number(completedTurnCounts[combatant.id]) || 0) >= this.getTurnAllowance(combatant));
      const actedIds = activeTurns
        .filter((combatant) => (Number(completedTurnCounts[combatant.id]) || 0) >= this.getTurnAllowance(combatant))
        .map((combatant) => combatant.id);

      if (roundIsComplete) {
        await this.update({
          turn: null,
          'flags.d100-system.actedCombatants': [],
          'flags.d100-system.completedTurnCounts': new foundry.data.operators.ForcedDeletion(),
          'flags.d100-system.completedTurnRound': new foundry.data.operators.ForcedDeletion(),
          'flags.d100-system.combatStarted': false,
          'flags.d100-system.lastTurnWasNpc': null
        });
        return this.update({ round: Math.max(1, Number(this.round) || 1) + 1, turn: null });
      }

      return this.update({
        turn: null,
        'flags.d100-system.actedCombatants': actedIds,
        'flags.d100-system.completedTurnCounts': completedTurnCounts,
        'flags.d100-system.completedTurnRound': Number(this.round),
        'flags.d100-system.combatStarted': true,
        'flags.d100-system.lastTurnWasNpc': this._isNpcTurn(currentCombatant)
      });
    }

    async nextTurn() {
      return this;
    }
  }

  // Per-user, per-browser UI preferences (sidebar collapsed, compact view). Never required to
  // render correctly, so every access is guarded.
  function readUiPref(key, fallback = false) {
    try {
      const value = window.localStorage.getItem(`d100-system.${key}`);
      return value === null ? fallback : value === 'true';
    } catch (error) {
      return fallback;
    }
  }
  function writeUiPref(key, value) {
    try { window.localStorage.setItem(`d100-system.${key}`, String(!!value)); } catch (error) { /* ignore */ }
  }

  // Hover preview for weapon / spell / action rows: shows the item's numbers and description
  // without opening it or sending it to chat.
  function buildItemTooltipHtml(item) {
    if (!item) return '';
    const s = item.system ?? {};
    const rows = [];
    const add = (label, value) => {
      const text = String(value ?? '').trim();
      if (text && text !== '0') rows.push(`<div class="ss-tip-row"><span>${escapeHtmlAttr(label)}</span><strong>${escapeHtmlAttr(text)}</strong></div>`);
    };
    if (item.type === 'spell') {
      add('School', skillLabels[String(s.magicSkill ?? '').trim()] ?? s.magicSkill);
      add('Tier', s.tier);
      add('Action', getActionTypeLabel(s.actionType));
      add('Range', s.range);
      add('Cost', s.resourceCost);
      add('Empowerment', [s.empowermentCost ? `${s.empowermentCost} each` : '', s.empowermentDice].filter(Boolean).join(' · '));
      add(String(s.damageType ?? 'healing') === 'healing' ? 'Healing' : `${getResistanceTypeLabel(String(s.damageType))} Damage`, s.damageHealing);
    } else if (item.type === 'npcAction') {
      add('Action', getActionTypeLabel(s.actionType));
      add('Range', s.range);
      add(String(s.effectType ?? 'healing') === 'healing' ? 'Healing' : `${getResistanceTypeLabel(String(s.effectType))} Damage`, s.dice);
      add('Recharge', s.recharge);
    } else {
      add('Damage', `${s.damageDice ?? s.damage ?? ''} ${s.damageType ?? ''}`);
      add('Range', s.range);
      add('Tier', s.tier);
      add('Skill', skillLabels[String(s.skill ?? '').trim()] ?? s.skill);
      add('Break Points', s.breakPoints);
    }
    const plain = String(s.description ?? '').replace(/\[\[[^\]]*\]\]/g, '…').replace(/<[^>]+>/g, '').trim();
    const desc = plain ? `<p class="ss-tip-desc">${escapeHtmlAttr(plain.length > 420 ? `${plain.slice(0, 420)}…` : plain).replace(/\n/g, '<br>')}</p>` : '';
    return `<div class="ss-item-tip"><h4>${escapeHtmlAttr(item.name)}</h4>${rows.join('')}${desc}</div>`;
  }

  class D100ActorSheet extends ActorSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        classes: ['d100-system', 'sheet', 'actor'],
        template: 'systems/d100-system/templates/actor/actor-sheet.hbs',
        width: 700,
        height: 640,
        tabs: [{ navSelector: '.sheet-tabs', contentSelector: '.sheet-body', initial: 'summary' }]
      });
    }

    static MIN_WIDTH = 620;
    static MIN_HEIGHT = 480;

    setPosition(position = {}) {
      const requestedWidth = position.width !== undefined ? position.width : this.position?.width;
      if (requestedWidth !== undefined && requestedWidth !== 'auto') {
        position.width = Math.max(D100ActorSheet.MIN_WIDTH, Number(requestedWidth) || 0);
      }
      const requestedHeight = position.height !== undefined ? position.height : this.position?.height;
      if (requestedHeight !== undefined && requestedHeight !== 'auto') {
        position.height = Math.max(D100ActorSheet.MIN_HEIGHT, Number(requestedHeight) || 0);
      }
      return super.setPosition(position);
    }

    async _updateObject(event, formData) {
      const isNpc = this.actor.type === 'npc';
      const hasLevelField = Object.prototype.hasOwnProperty.call(formData ?? {}, 'system.level');
      const oldLevel = Math.max(1, Math.floor(Number(this.actor.system.level) || 1));

      await super._updateObject(event, formData);

      if (isNpc && hasLevelField) {
        const newLevel = Math.max(1, Math.floor(Number(this.actor.system.level) || 1));
        if (newLevel !== oldLevel) {
          const category = [...(this.actor.items ?? [])]
            .filter((item) => item.type === 'category')
            .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
            .slice(0, 1)[0];
          if (category) {
            await this._reconcileCategoryTraitChoices(category, oldLevel, newLevel);
          }
        }
      }
    }

    getData() {
      const context = super.getData();
      const isNpc = context.actor.type === 'npc';
      const isCharacter = context.actor.type === 'character';
      const attributes = context.actor.system.attributes ?? {};
      const skills = context.actor.system.skills ?? {};
      const resource = context.actor.system.resource ?? {};
      const health = context.actor.system.health ?? {};
      const isEditMode = !!this._editMode;
      const resourceType = resourceOptions.includes(resource.type) ? resource.type : 'adrenaline';
      const resourceValue = Number(resource.value) || 0;
      const resourceModifier = Number(resource.modifier) || 0;
      const movementValue = calculateActorTotalMovement(context.actor);
      const conditionMovement = calculateConditionMovementOverride(context.actor);
      const movementValueAfterConditions = conditionMovement.forceZero
        ? 0
        : Math.max(0, movementValue - conditionMovement.penalty);
      const armorDefense = getEquippedArmorDefense(context.actor);
      const shieldDefense = getActiveShieldDefense(context.actor);
      const baseDefense = isNpc ? Number(context.actor.system.defense) || 0 : 0;
      const defenseValue = baseDefense + armorDefense + shieldDefense + (Number(context.actor.system.defenseModifier) || 0);
      const resourceMax = Math.max(0, (Number(context.actor.system.level) || 1) * 5 + resourceModifier + (Number(context.actor.system.resource?.effectBonus) || 0));
      const resourcePercent = resourceMax > 0 ? Math.min(100, Math.max(0, (resourceValue / resourceMax) * 100)) : 0;
      const healthValue = Number(health.value) || 0;
      const healthMax = calculateHealthMax(context.actor);
      const healthPercent = healthMax > 0 ? Math.min(100, Math.max(0, (healthValue / healthMax) * 100)) : 0;
      const toughness = Number(attributes.toughness) || 1;
      const level = Number(context.actor.system.level ?? context.actor.system.challenge) || 1;
      const scarBonusLevels = [5, 9, 13, 17];
      const scarMax = 1 + toughness + scarBonusLevels.filter((value) => value <= level).length;
      const scarValue = Math.min(scarMax, Math.max(0, Number(context.actor.system.scars) || 0));
      const actorFlagState = this.actor?.flags?.['d100-system'] ?? {};
      const activeAttributeTab = this._activeAttributeTab ?? actorFlagState.activeAttributeTab ?? 'attributes';
      const storedDetailTab = this._activeDetailTab ?? actorFlagState.activeDetailTab ?? 'vitals';
      let activeDetailTab = isNpc && storedDetailTab === 'healing' ? 'vitals' : storedDetailTab;
      if (!isEditMode && activeDetailTab === 'vitals') activeDetailTab = 'resistances';

      const resistanceModSource = context.actor.system.resistanceMod && typeof context.actor.system.resistanceMod === 'object' && Object.keys(context.actor.system.resistanceMod).length
        ? context.actor.system.resistanceMod
        : context.actor.system.resistances;
      const resistanceMap = resistanceModSource && typeof resistanceModSource === 'object'
        ? Object.entries(resistanceModSource)
            .reduce((acc, [key, value]) => {
              acc[String(key).trim().toLowerCase()] = Number(value) || 0;
              return acc;
            }, {})
        : {};

      const resistanceRows = resistanceTypeOptions.map((option) => {
        const type = String(option.value).trim().toLowerCase();
        const modifier = Number(resistanceMap[type]) || 0;
        const baseValue = getResistanceBaseValue(context.actor, type);
        const totalValue = baseValue + modifier;
        return {
          type,
          modifier,
          baseValue,
          totalValue,
          label: option.label
        };
      });

      const healingEntries = Array.isArray(context.actor.system.healing)
        ? context.actor.system.healing.map((entry) => ({
            healer: String(entry?.healer ?? '').trim(),
            source: String(entry?.source ?? '').trim(),
            times: Number(entry?.times) || 0
          }))
        : [];
      const activeEffects = [...(context.actor.effects ?? [])]
        .filter((effect) => !CONDITION_DEFS[effect.flags?.['d100-system']?.condition])
        .filter((effect) => !effect.flags?.['d100-system']?.vitalIndicator)
        .map((effect) => ({
          id: effect.id,
          name: effect.name || 'Active Effect',
          img: effect.img,
          disabled: !!effect.disabled,
          typeLabel: getEffectTypeLabel(effect),
          quantity: Math.max(0, Number(effect.flags?.['d100-system']?.quantity) || 1),
          sourceItemName: ''
        }));
      const transferredItemEffects = [...(context.actor.items ?? [])]
        .filter((item) => isAutomaticEffectSource(item) && item.type !== 'race')
        .flatMap((item) => getItemEffects(item)
          .filter((effect) => effect.transfer)
          .map((effect) => ({
            id: `source-${item.id}-${effect.id}`,
            name: effect.name || 'Active Effect',
            img: effect.img,
            disabled: !!effect.disabled,
            typeLabel: getEffectTypeLabel(effect),
            quantity: Math.max(0, Number(effect.flags?.['d100-system']?.quantity) || 1),
            sourceItemName: item.name || 'Item'
          })));
      activeEffects.push(...transferredItemEffects);
      const enabledEffects = activeEffects.filter((effect) => !effect.disabled);
      const inactiveEffects = activeEffects.filter((effect) => effect.disabled);

      const system = foundry.utils.deepClone(context.actor.system);
      system.level = level;
      if (isNpc) system.turnsPerRound = Math.max(1, Math.floor(Number(system.turnsPerRound) || 1));
      system.health = {
        ...system.health,
        value: healthValue,
        modifier: Number(health.modifier) || 0,
        max: Number(health.max) || 0
      };
      system.resource = {
        ...system.resource,
        value: resourceValue,
        modifier: resourceModifier
      };
      system.defenseModifier = Number(context.actor.system.defenseModifier) || 0;
      system.movementModifier = Number(context.actor.system.movementModifier) || 0;
      context.system = system;
      context.isNpc = isNpc;
      context.isCharacter = isCharacter;
      context.npcRoleOptions = npcRoleOptions;
      context.npcTraitItems = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'trait')
        .map((item) => ({ id: item.id, name: item.name || 'Trait', description: String(item.system?.description ?? '').trim(), pointCost: Math.max(0, Math.floor(Number(item.system?.traitPointCost) || 0)) }));
      context.traitPointTotal = context.npcTraitItems.reduce((sum, item) => sum + item.pointCost, 0);
      context.traitPointBase = Math.max(0, getLevelProgression(level).traitPoints);
      context.traitPointModifier = Math.floor(Number(context.actor.system.traitPointModifier) || 0);
      context.traitPointMax = Math.max(0, context.traitPointBase + context.traitPointModifier);
      const activeCategory = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'category')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .slice(0, 1)[0];
      context.activeCategory = activeCategory;
      context.hasCategory = !!(activeCategory || context.actor.system.category);
      const categoryTraitChoices = context.actor.system.categoryTraitChoices ?? {};
      context.categoryTraitBuckets = categoryTraitBucketDefs
        .filter((bucket) => bucket.level <= level)
        .map((bucket) => {
          const available = Array.isArray(activeCategory?.system?.[bucket.field]) ? activeCategory.system[bucket.field] : [];
          const choice = categoryTraitChoices[bucket.key];
          return {
            key: bucket.key,
            label: bucket.label,
            hasOptions: available.length > 0,
            chosen: choice ? {
              uuid: choice.uuid,
              name: choice.name || 'Trait',
              description: String(choice.description ?? '').trim(),
              // Editable on this sheet (see the matching fields/handlers below) without
              // touching the Category's own pool entry or the original Trait item —
              // this NPC's own independent copy, same as name/description already are.
              areaOfEffect: !!choice.areaOfEffect,
              areaShape: choice.areaShape ?? 'rect',
              areaSize: Number(choice.areaSize) || 1,
              areaColor: choice.areaColor ?? '#6366f1',
              areaRayLength: Number(choice.areaRayLength) || 1,
              areaRayWidth: Number(choice.areaRayWidth) || 1
            } : null
          };
        })
        .filter((bucket) => bucket.hasOptions);
      const weaponTechniqueState = getWeaponTechniqueState(context.actor);
      context.weaponTechniqueItems = weaponTechniqueState.weaponTechniqueItems;
      context.activeWeaponTechnique = weaponTechniqueState.activeWeaponTechnique;
      context.auraActionCount = Math.max(0, Math.floor(Number(context.actor.system.auraActionCount) || 0));
      context.npcActionItems = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'npcAction' && item.system?.auraAction)
        .slice(0, context.auraActionCount)
        .map((item) => ({ id: item.id, name: item.name || 'NPC Action', description: String(item.system?.description ?? '').trim() }));
      context.npcCombatActions = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'npcAction' && !item.system?.auraAction)
        .map((item) => {
          const recharge = Math.max(0, Math.floor(Number(item.system?.recharge) || 0));
          const recharging = recharge > 0 && !!item.flags?.['d100-system']?.recharging;
          const rechargeProgress = recharging
            ? Math.min(recharge, Math.max(0, Math.floor(Number(item.flags?.['d100-system']?.rechargeProgress) || 0)))
            : recharge;
          const effectType = String(item.system?.effectType ?? 'healing');
          return {
            id: item.id,
            name: item.name || 'NPC Action',
            range: Number(item.system?.range) || 0,
            actionTypeLabel: getActionTypeLabel(item.system?.actionType),
            dice: String(item.system?.dice ?? '').trim(),
            effectLabel: effectType === 'healing' ? 'Healing' : `${getResistanceTypeLabel(effectType)} Damage`,
            recharge,
            rechargeProgress,
            rechargePercent: recharge > 0 ? Math.min(100, (rechargeProgress / recharge) * 100) : 0,
            hasRecharge: recharge > 0,
            usable: !recharging
          };
        });
      context.movementValue = movementValueAfterConditions;
      context.baseMovementValue = movementValue;
      context.defenseValue = defenseValue;
      context.armorDefense = armorDefense;
      context.shieldDefense = shieldDefense;
      context.showForcedMovementResistance = isEditMode || (Number(context.actor.system?.forcedMovementResistance) || 0) !== 0;
      const activeCombat = game.combat;
      let activeCombatant = null;
      if (activeCombat) {
        const tokenId = context.actor.token?.id ?? context.actor.getActiveTokens?.()[0]?.id ?? null;
        activeCombatant = (tokenId && activeCombat.combatants.find((c) => c.tokenId === tokenId))
          ?? activeCombat.combatants.find((c) => c.actorId === context.actor.id)
          ?? null;
      }
      context.hasActiveCombat = !!activeCombatant;
      context.combatantId = activeCombatant?.id ?? null;
      context.reactionUsed = !!activeCombatant?.flags?.['d100-system']?.reactionUsed;
      context.scarMax = scarMax;
      context.scarValue = scarValue;
      context.scarPips = Array.from({ length: scarMax }, (_, index) => ({
        index,
        active: index < scarValue
      }));
      context.resistanceRows = resistanceRows;
      context.resistanceTypeOptions = resistanceTypeOptions;
      context.healingEntries = healingEntries;
      context.enabledEffects = enabledEffects;
      context.inactiveEffects = inactiveEffects;
      context.activeConditions = getActorActiveConditions(context.actor).map(({ key, def, stacks, effectId }) => ({
        key, effectId, stacks,
        label: def.label,
        icon: def.icon,
        description: def.description,
        stackable: !!def.stackable
      }));
      context.conditionOptions = CONDITION_LIST.map((def) => ({ key: def.key, label: def.label }));
      context.activeAttributeTab = activeAttributeTab;
      context.activeDetailTab = activeDetailTab;
      context.isEditMode = isEditMode;
      {
        const effectiveSize = getEffectiveActorSize(context.actor);
        context.effectiveSizeLabel = effectiveSize !== getBaseActorSize(context.actor) ? `${effectiveSize} squares` : '';
      }
      this._equippedItemsOpen = this._equippedItemsOpen ?? true;
      this._unequippedItemsOpen = this._unequippedItemsOpen ?? true;
      this._consumableItemsOpen = this._consumableItemsOpen ?? true;
      this._miscItemsOpen = this._miscItemsOpen ?? true;
      context.equippedItemsOpen = !!this._equippedItemsOpen;
      context.unequippedItemsOpen = !!this._unequippedItemsOpen;
      context.consumableItemsOpen = !!this._consumableItemsOpen;
      context.miscItemsOpen = !!this._miscItemsOpen;
      this._combatVitalsOpen = this._combatVitalsOpen ?? true;
      this._npcActionsOpen = this._npcActionsOpen ?? true;
      this._weaponTechniqueOpen = this._weaponTechniqueOpen ?? true;
      this._combatEquipmentOpen = this._combatEquipmentOpen ?? true;
      this._combatSpellsOpen = this._combatSpellsOpen ?? true;
      context.combatVitalsOpen = !!this._combatVitalsOpen;
      context.npcActionsOpen = !!this._npcActionsOpen;
      context.weaponTechniqueOpen = !!this._weaponTechniqueOpen;
      context.combatEquipmentOpen = !!this._combatEquipmentOpen;
      context.combatSpellsOpen = !!this._combatSpellsOpen;
      context.professionItems = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'profession')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .slice(0, 1);
      const { professionFeatures, raceFeatures, activeRace, hasRace } = getProfessionAndRaceFeatures(context.actor);
      context.professionFeatures = professionFeatures;
      Object.assign(context, getSpecializationFeatures(context.actor));
      context.raceFeatures = raceFeatures;
      context.activeRace = activeRace;
      context.hasRace = hasRace;

      context.resourceLabel = resourceType.charAt(0).toUpperCase() + resourceType.slice(1);
      context.resourceType = resourceType;
      context.resourceValue = resourceValue;
      context.resourceMax = resourceMax;
      context.resourcePercent = resourcePercent;
      context.healthValue = healthValue;
      context.healthMax = healthMax;
      context.healthPercent = healthPercent;
      context.attributeEntries = summaryAttributeOrder.map((key) => ({
        key,
        label: attributeLabels[key] ?? key,
        value: Number(attributes[key]) || 1,
        target: (Number(attributes[key]) || 1) * 10,
        checkTarget: (Number(attributes[key]) || 1) * 11,
        max: isNpc ? getLevelProgression(level).attributeMax : 9
      }));
      if (isNpc) {
        context.npcAttributeMax = getLevelProgression(level).attributeMax;
        context.npcAttributeBudget = getLevelProgression(level).attributeBudget;
        context.npcAttributeTotal = summaryAttributeOrder.reduce((sum, key) => sum + (Number(attributes[key]) || 0), 0);
      }
      const fieldsOfStudy = context.actor.system.fieldsOfStudy ?? {};
      const fieldOfStudyCount = Math.min(9, Math.max(0, Number(attributes.observation) || 0));
      context.fieldsOfStudy = Array.from({ length: fieldOfStudyCount }, (_, index) => {
        const key = String(index + 1);
        const entry = fieldsOfStudy[key] ?? {};
        return {
          key,
          name: String(entry.name ?? '').trim(),
          trained: !!entry.trained
        };
      });

      context.attributeOptions = Object.entries(attributeLabels).map(([key, label]) => ({
        key,
        label
      }));

      const skillTalentMap = {};
      const talentItems = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'talent')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)));
      const getTalentSlots = (skillKey) => {
        const skillValue = Math.min(9, Math.max(0, Number(skills[skillKey]) || 0));
        const slots = [
          { milestone: 3, maxTier: 1, label: 'Tier 1' },
          { milestone: 6, maxTier: 2, label: 'Tier 1 or 2' },
          { milestone: 9, maxTier: 3, label: 'Any Tier' }
        ].filter((slot) => skillValue >= slot.milestone)
          .map((slot) => ({ ...slot, talent: null }));
        const talents = talentItems
          .filter((item) => String(item.system?.skill ?? '').trim() === skillKey)
          .map((item) => ({
            id: item.id,
            name: item.name || 'Talent',
            description: String(item.system?.description ?? '').trim(),
            tier: Math.max(1, Number(item.system?.tier) || 1),
            usesPerDay: Number(item.system?.usesPerDay) || 0,
            actionTypeLabel: getActionTypeLabel(item.system?.actionType),
            slot: Number(item.system?.talentSlot) || 0
          }));

        for (const talent of talents) {
          const assignedSlot = slots.find((slot) => slot.milestone === talent.slot && !slot.talent && talent.tier <= slot.maxTier)
            ?? slots.find((slot) => !slot.talent && talent.tier <= slot.maxTier);
          if (assignedSlot) assignedSlot.talent = talent;
        }
        return slots;
      };

      for (const group of skillGroups) {
        group.keys.forEach((key) => {
          const entries = talentItems
            .filter((item) => String(item.system?.skill ?? '').trim() === key)
            .slice(0, 3)
            .map((item) => ({
              id: item.id,
              name: item.name || 'Talent',
              description: String(item.system?.description ?? '').trim(),
              tier: Number(item.system?.tier) || 1,
              usesPerDay: Number(item.system?.usesPerDay) || 0,
              actionTypeLabel: getActionTypeLabel(item.system?.actionType)
            }));
          skillTalentMap[key] = entries;
        });
      }

      const favoriteSkillKeys = Array.isArray(actorFlagState.favoriteSkills) ? actorFlagState.favoriteSkills : [];
      context.skillGroups = skillGroups.map(group => ({
        label: group.label,
        entries: group.keys
          .map(key => ({
            key,
            label: skillLabels[key] ?? key,
            value: Math.min(9, Math.max(0, Number(skills[key]) || 0)),
            talents: Array.isArray(skillTalentMap[key]) ? skillTalentMap[key] : [],
            talentSlots: getTalentSlots(key),
            favorite: favoriteSkillKeys.includes(key)
          }))
          .sort((a, b) => group.label === 'General' ? a.label.localeCompare(b.label) : 0)
      }));
      context.favoriteSkillEntries = context.skillGroups
        .flatMap((group) => group.entries)
        .filter((skill) => skill.favorite);
      context.skillTalentMap = skillTalentMap;

      if (isCharacter) {
        const characterLevel = Math.max(1, Math.floor(Number(context.actor.system.level) || 1));
        const isHuman = String(context.actor.system.race ?? '').trim().toLowerCase() === 'human';
        let skillPointsMax = 21 + (3 * characterLevel);
        if (isHuman && characterLevel >= 15) {
          skillPointsMax += 2 * (characterLevel - 14);
        }
        const skillPointsUsed = Object.values(skills ?? {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
        context.skillPointsUsed = skillPointsUsed;
        context.skillPointsMax = skillPointsMax;
        context.skillPointsOverBudget = skillPointsUsed > skillPointsMax;
      }

      const mapWeaponEntry = (item) => {
          const tier = Math.max(0, Number(item.system?.tier) || 0);
          const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
          const maxBreakPoints = 5 + 5 * tier;
          return {
            id: item.id,
            name: item.name,
            damage: String(item.system?.damageDice ?? item.system?.damage ?? '1d6').trim() || '1d6',
            range: String(item.system?.range ?? '1').trim() || '1',
            tier,
            breakPoints,
            maxBreakPoints,
            isBroken: breakPoints >= maxBreakPoints,
            skill: String(item.system?.skill ?? 'light_weapons').trim() || 'light_weapons',
            skillLabel: skillLabels[String(item.system?.skill ?? 'light_weapons').trim()] ?? 'Weapon',
            skillValue: Math.min(9, Math.max(0, Number(skills[String(item.system?.skill ?? 'light_weapons').trim()]) || 0))
          };
      };
      const weaponItems = [...(context.actor.items ?? [])]
        .filter((item) => isWeaponItem(item) && item.system?.equipped !== false)
        .slice(0, 3)
        .map(mapWeaponEntry);
      context.weaponItems = weaponItems;

      const getEquippedGearByCategory = (category) => [...(context.actor.items ?? [])]
        .filter((item) => (item.type === 'gear' && String(item.system?.category ?? '').trim() === category || item.type === 'armor' && item.system?.armorType === category) && item.system?.equipped !== false)
        .map((item) => {
          const tier = Math.max(0, Number(item.system?.tier) || 0);
          const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
          const maxBreakPoints = 5 + 5 * tier;
          return {
            id: item.id,
            name: item.name || category,
            defense: Number(item.system?.defense ?? 0) || 0,
            tier,
            breakPoints,
            maxBreakPoints,
            isBroken: breakPoints >= maxBreakPoints
          };
        });
      context.armorItems = getEquippedGearByCategory('armor');
      context.shieldItems = getEquippedGearByCategory('shield');
      context.armorItems = context.armorItems.slice(0, 1);
      context.shieldItems = context.shieldItems.slice(0, 1);
      context.shieldItems.forEach((shield) => {
        shield.isBlocking = shield.id === context.actor.flags?.['d100-system']?.activeShieldId;
      });

      const gearItems = [...(context.actor.items ?? [])]
        .filter((item) => ['gear', 'armor', 'weapon'].includes(item.type))
        .map((item) => {
          const category = item.type === 'weapon'
            ? 'weapon'
            : item.type === 'armor'
            ? String(item.system?.armorType ?? 'armor').trim() || 'armor'
            : String(item.system?.category ?? 'misc').trim() || 'misc';
          const tier = Math.max(0, Number(item.system?.tier) || 0);
          const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
          const maxBreakPoints = 5 + 5 * tier;
          const showDamage = category === 'weapon' || category === 'magic_item';
          const showDefense = category === 'armor' || category === 'shield';
          return {
            id: item.id,
            documentType: item.type,
            name: item.name || (item.type === 'armor' ? 'Armor' : item.type === 'weapon' ? 'Weapon' : 'Gear'),
            category,
            quantity: Math.max(0, Number(item.system?.quantity) || 0),
            tier,
            actionTypeLabel: item.type === 'gear' ? getActionTypeLabel(item.system?.actionType) : '',
            ammunition: !!item.system?.ammunition,
            equipped: item.system?.equipped !== false,
            hasDamage: showDamage,
            damage: showDamage ? (String(item.system?.damageDice ?? item.system?.damage ?? '').trim() || null) : null,
            hasDefense: showDefense,
            defense: showDefense ? (Number(item.system?.defense) || 0) : null,
            breakPoints,
            maxBreakPoints,
            isBroken: breakPoints >= maxBreakPoints
          };
        });
      context.equippedGearItems = gearItems.filter((item) => item.equipped && item.category !== 'consumable');
        context.equippedWeapons = context.equippedGearItems.filter((item) => item.category === 'weapon').slice(0, 3);
      context.equippedShields = context.equippedGearItems.filter((item) => item.category === 'shield').slice(0, 1);
      context.equippedArmor = context.equippedGearItems.filter((item) => item.category === 'armor').slice(0, 1);
      context.equippedMagicItems = context.equippedGearItems.filter((item) => item.category === 'magic_item');
      context.unequippedGearItems = gearItems.filter((item) => !item.equipped && item.category !== 'consumable');
      context.unequippedWeapons = context.unequippedGearItems.filter((item) => item.category === 'weapon');
      context.unequippedArmor = context.unequippedGearItems.filter((item) => item.category === 'armor');
      context.unequippedShields = context.unequippedGearItems.filter((item) => item.category === 'shield');
      context.unequippedMagicItems = context.unequippedGearItems.filter((item) => item.category === 'magic_item');
      context.activeUnequippedItemTab = this._activeUnequippedItemTab ?? 'weapon';
      context.ammunitionGearItems = gearItems.filter((item) => item.category === 'consumable' && item.ammunition);
      context.consumableGearItems = gearItems.filter((item) => item.category === 'consumable' && !item.ammunition);
      context.activeConsumableItemTab = this._activeConsumableItemTab ?? 'ammunition';
      context.miscGearItems = gearItems.filter((item) => item.category === 'misc' || item.category === 'tool');

      const magicSkillKeys = ['cosmic_magic', 'druidic_magic', 'elemental_magic', 'light_magic', 'shadow_magic'];
      const magicTabLabels = {
        cosmic_magic: 'Cosmic',
        druidic_magic: 'Druidic',
        elemental_magic: 'Elemental',
        light_magic: 'Light',
        shadow_magic: 'Shadow'
      };
      const spellItems = [...(context.actor.items ?? [])].filter((item) => {
        const isLegacyMagicItem = item.type === 'gear' && String(item.system?.category ?? '').trim() === 'magic_item';
        return isLegacyMagicItem || item.type === 'spell';
      });
      const mapSpellEntry = (item, fallbackSkill = '') => {
        const damageHealing = String(item.system?.damageHealing ?? '').trim();
        const damageType = String(item.system?.damageType ?? 'healing').trim() || 'healing';
        const effectLabel = damageType === 'healing' ? 'Healing' : `${damageType.charAt(0).toUpperCase() + damageType.slice(1)} Damage`;
        const magicSkillCheck = String(item.system?.magicSkill ?? item.system?.skill ?? fallbackSkill).trim();
        return {
          id: item.id,
          name: item.name || 'Spell',
          description: String(item.system?.description ?? '').trim(),
          empowermentDescription: String(item.system?.empowermentDescription ?? '').trim(),
          range: String(item.system?.range ?? '').trim(),
          breakPoints: Number(item.system?.breakPoints ?? 0) || 0,
          tier: Number(item.system?.tier ?? 0) || 0,
          damageHealing,
          damageHealingLabel: damageHealing ? `${damageHealing} ${effectLabel}` : '',
          empowermentDice: String(item.system?.empowermentDice ?? '').trim(),
          resourceCost: Number(item.system?.resourceCost ?? 0) || 0,
          empowermentCost: Number(item.system?.empowermentCost ?? 0) || 0,
          actionTypeLabel: getActionTypeLabel(item.system?.actionType),
          magicSkillCheck,
          magicSkillLabel: skillLabels[magicSkillCheck] ?? 'Magic'
        };
      };
      const spellTabs = isNpc
        ? [{ key: 'npc-spells', label: 'Spells', maxTier: null, entries: spellItems.map((item) => mapSpellEntry(item)) }]
        : magicSkillKeys
          .filter((skillKey) => (Number(skills[skillKey]) || 0) > 0)
          .map((skillKey) => {
            const maxTier = getMaxSpellTier(skills[skillKey]);
            const entries = spellItems.filter((item) => {
            const itemSkill = String(item.system?.magicSkill ?? item.system?.skill ?? item.system?.magicSkillCheck ?? '').trim();
            const itemTier = Math.max(0, Number(item.system?.tier) || 0);
            return itemSkill === skillKey && itemTier <= maxTier;
            }).map((item) => mapSpellEntry(item, skillKey));
            return {
              key: skillKey,
              label: magicTabLabels[skillKey] ?? skillLabels[skillKey] ?? skillKey,
              maxTier,
              entries
            };
          });

      const activeMagicSkill = this._activeMagicSkillTab
        ?? spellTabs.find((tab) => tab.entries.length)?.key
        ?? spellTabs[0]?.key
        ?? 'cosmic_magic';

      context.spellTabs = spellTabs;
      context.activeMagicSkill = activeMagicSkill;

      // Favorites: any weapon, spell or (non-aura) NPC action can be starred; skills keep
      // their own favorite list. Stars live on the item as flags.d100-system.favorite.
      const favoriteDocs = [...(context.actor.items ?? [])].filter((item) => !!item.flags?.['d100-system']?.favorite);
      const favoriteIds = new Set(favoriteDocs.map((item) => item.id));
      weaponItems.forEach((entry) => { entry.isFavorite = favoriteIds.has(entry.id); });
      spellTabs.forEach((tab) => tab.entries.forEach((entry) => { entry.isFavorite = favoriteIds.has(entry.id); }));
      (context.npcCombatActions ?? []).forEach((entry) => { entry.isFavorite = favoriteIds.has(entry.id); });
      context.favoriteWeapons = favoriteDocs.filter((item) => isWeaponItem(item)).map(mapWeaponEntry);
      context.favoriteSpells = favoriteDocs.filter((item) => item.type === 'spell').map((item) => mapSpellEntry(item));
      context.favoriteActions = (context.npcCombatActions ?? []).filter((entry) => entry.isFavorite);
      context.hasFavorites = !!((context.favoriteSkillEntries?.length ?? 0) || context.favoriteWeapons.length || context.favoriteSpells.length || context.favoriteActions.length);
      context.sidebarCollapsed = readUiPref('sidebar', false);

      return context;
    }

    _rememberFeatureOpen(event, group) {
      if (!this._openFeatureLevels) {
        this._openFeatureLevels = { profession: [], race: [] };
      }
      const level = Number(event.currentTarget.dataset.featureLevel) || 0;
      if (!level) return;
      const key = group === 'race' ? 'race' : 'profession';
      const existing = this._openFeatureLevels[key] ?? [];
      if (!existing.includes(level)) {
        this._openFeatureLevels[key] = [...existing, level];
      }
    }

    _onSectionContext(kind, sectionElement) {
      const actor = this.actor;
      if (kind === 'resistances') {
        const rows = [...(sectionElement?.querySelectorAll('.resistance-row') ?? [])].map((row) => {
          const inputs = row.querySelectorAll('input');
          return `<tr><td>${escapeHtmlAttr(row.querySelector('.resistance-label')?.textContent?.trim() ?? '')}</td><td>${inputs[0]?.value ?? 0}</td><td>${inputs[1]?.value ?? 0}</td><td><strong>${row.querySelector('strong')?.textContent?.trim() ?? 0}</strong></td></tr>`;
        }).join('');
        showSectionInfoDialog({
          actor, title: 'Resistances', subtitle: 'Resistances',
          bodyHtml: `<table class="section-info-table"><thead><tr><th>Type</th><th>Base</th><th>Mod</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>`
        });
        return;
      }
      if (kind === 'healing') {
        const entries = Array.isArray(actor.system.healing) ? actor.system.healing : [];
        const rows = entries.map((entry) => `<tr><td>${escapeHtmlAttr(String(entry?.healer ?? ''))}</td><td>${escapeHtmlAttr(String(entry?.source ?? ''))}</td><td>${Number(entry?.times) || 0}</td></tr>`).join('');
        showSectionInfoDialog({
          actor, title: 'Healing Tracker', subtitle: 'Resets on a Long Rest',
          bodyHtml: rows
            ? `<table class="section-info-table"><thead><tr><th>Healed By</th><th>Ability</th><th>Times</th></tr></thead><tbody>${rows}</tbody></table>`
            : '<p>No healing entries recorded.</p>'
        });
        return;
      }
      if (kind === 'profession' || kind === 'race') {
        const { professionFeatures, raceFeatures, activeRace } = getProfessionAndRaceFeatures(actor);
        const activeProfession = [...(actor.items ?? [])].find((item) => item.type === 'profession');
        const features = kind === 'profession' ? professionFeatures : raceFeatures;
        const name = kind === 'profession' ? (activeProfession?.name ?? 'Profession') : (activeRace?.name ?? 'Race');
        showSectionInfoDialog({
          actor, title: `${name} Features`, subtitle: kind === 'profession' ? 'Profession Features' : 'Race Features',
          bodyHtml: buildFeatureListHtml(features)
        });
        return;
      }
      if (kind === 'specialization') {
        const info = getSpecializationFeatures(actor);
        showSectionInfoDialog({
          actor,
          title: info.chosenSpecializationName ? `${info.chosenSpecializationName} Features` : 'Specialization',
          subtitle: 'Specialization Features',
          bodyHtml: info.chosenSpecializationName ? buildFeatureListHtml(info.specializationFeatures) : '<p>No Specialization chosen.</p>'
        });
      }
    }

    _rememberSpecializationFeatureOpen(event) {
      this._openSpecializationFeatures = this._openSpecializationFeatures ?? new Set();
      const id = event.currentTarget.dataset.specFeatureId;
      if (id) this._openSpecializationFeatures.add(id);
    }

    _restoreFeatureOpenState(html) {
      const openByGroup = this._openFeatureLevels ?? { profession: [], race: [] };
      html.find('details[data-feature-level]').each((_, element) => {
        const level = Number(element.dataset.featureLevel) || 0;
        const isRace = element.closest('.race-features-block') !== null;
        const group = isRace ? 'race' : 'profession';
        element.open = (openByGroup[group] ?? []).includes(level);
      });
      html.find('details[data-spec-feature-id]').each((_, element) => {
        element.open = !!this._openSpecializationFeatures?.has(element.dataset.specFeatureId);
      });
    }

    activateListeners(html) {
      super.activateListeners(html);
      const ownerColor = getActorOwnerColor(this.actor);
      const sheetElement = this.element?.[0];
      sheetElement?.style.setProperty('--d100-sheet-border-color', ownerColor);
      sheetElement?.closest?.('.app')?.style.setProperty('--d100-sheet-border-color', ownerColor);
      this._restoreFeatureOpenState(html);

      // Saves, Weapon Attacks and Spells can be dragged straight onto the macro hotbar
      // for quick access — see the "hotbarDrop" hook for what the resulting macro does.
      html.find('[data-drag-type]').each((_, el) => {
        el.addEventListener('dragstart', (event) => {
          const actionType = el.dataset.dragType;
          const payload = {
            type: 'd100-macro-action',
            actionType,
            actorUuid: this.actor.uuid,
            label: el.dataset.dragLabel || this.actor.name
          };
          if (actionType === 'save' || actionType === 'attribute-check') payload.attributeKey = el.dataset.attribute;
          if (actionType === 'weapon-attack' || actionType === 'spell-cast') payload.itemId = el.dataset.itemId;
          event.dataTransfer.setData('text/plain', JSON.stringify(payload));
        });
      });

      // Item rows (NPC actions, aura actions, spells, weapons) can be dragged straight onto
      // the Items sidebar (or another sheet) to copy them. Buttons that carry their own
      // hotbar-macro payload (data-drag-type) keep that behavior and are skipped here.
      html.find('.npc-action-row, .npc-feature-item-row, .spell-table-row, .weapon-display-row').each((_, row) => {
        const itemId = row.dataset.itemId;
        if (!itemId || !this.actor.items.get(itemId)) return;
        row.setAttribute('draggable', 'true');
        row.addEventListener('dragstart', (event) => {
          if (event.target?.closest?.('[data-drag-type]')) return;
          const item = this.actor.items.get(itemId);
          if (!item) return;
          event.dataTransfer.setData('text/plain', JSON.stringify({ type: 'Item', uuid: item.uuid }));
        });
      });

      // Collapsible stats sidebar and compact view (remembered per browser).
      const sheetForm = this.element?.[0]?.querySelector?.('form.d100-system');
      // Right-clicking a section header opens its contents in a dialog that can be sent to chat.
      html.find('summary[data-section-dialog]').on('contextmenu', (event) => {
        event.preventDefault();
        event.stopPropagation();
        this._onSectionContext(event.currentTarget.dataset.sectionDialog, event.currentTarget.closest('details'));
      });
      html.find('[data-action="preview-portrait"]').click((event) => {
        event.preventDefault();
        showPortraitPreview(this.actor);
      });
      html.find('[data-action="toggle-sidebar"]').click((event) => {
        event.preventDefault();
        writeUiPref('sidebar', sheetForm?.classList.toggle('sidebar-collapsed'));
      });

      // Sections start collapsed; each one remembers whether you last left it open (per actor, per browser).
      // The first section of every tab opens by default so a tab is never an empty list of headings.
      html.find('details.stat-block').each((_, section) => {
        const key = [...section.classList].filter((name) => name !== 'stat-block').join('.');
        if (!key) return;
        const storageKey = `d100-system.sec.${this.actor.id}.${key}`;
        let stored = null;
        try { stored = window.localStorage.getItem(storageKey); } catch (error) { /* ignore */ }
        if (stored !== null) {
          section.open = stored === '1';
        } else {
          const tab = section.closest('.tab');
          section.open = section.hasAttribute('data-default-open') || (!!tab && tab.querySelector('details.stat-block') === section);
        }
        section.addEventListener('toggle', () => {
          try { window.localStorage.setItem(storageKey, section.open ? '1' : '0'); } catch (error) { /* ignore */ }
        });
      });

      // Skill rows: expand/collapse their talent slots.
      html.find('.skill-expand').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.closest('.skill-row-wrap')?.classList.toggle('open');
      });

      // Items tab search: filters rows by name as you type.
      html.find('.item-search').on('input', (event) => {
        const term = String(event.currentTarget.value ?? '').trim().toLowerCase();
        const tab = event.currentTarget.closest('.tab');
        if (!tab) return;
        const rows = [...tab.querySelectorAll('[data-item-id]')]
          .filter((el) => !['BUTTON', 'INPUT', 'A'].includes(el.tagName) && !el.parentElement?.closest('[data-item-id]'));
        rows.forEach((row) => { row.hidden = !!term && !row.textContent.toLowerCase().includes(term); });
        if (term) tab.querySelectorAll('details.stat-block').forEach((section) => { section.open = true; });
      });

      // Star / unstar a weapon, spell or action for the Favorites tab.
      html.find('.item-favorite-toggle').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        await item.setFlag('d100-system', 'favorite', !item.flags?.['d100-system']?.favorite);
      });

      // Item preview tooltips.
      html.find('.npc-action-row, .spell-table-row, .weapon-display-row[data-item-id], .favorite-card').each((_, row) => {
        const item = this.actor.items.get(row.dataset.itemId);
        if (!item || item.type === 'armor' || ['armor', 'shield'].includes(String(item.system?.category ?? ''))) return;
        row.removeAttribute('title');
        row.addEventListener('mouseenter', () => {
          try {
            game.tooltip.activate(row, { html: buildItemTooltipHtml(item), cssClass: 'ss-item-tooltip', direction: 'RIGHT' });
          } catch (error) { /* tooltips are cosmetic */ }
        });
        row.addEventListener('mouseleave', () => { try { game.tooltip.deactivate(); } catch (error) { /* ignore */ } });
      });

      // Edit Mode: create a new blank NPC Action / Aura Action / Spell right from the sheet.
      html.find('.item-list-add').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this._editMode) return;
        const { itemType, aura } = event.currentTarget.dataset;
        const isAura = aura === 'true';
        const itemData = {
          name: itemType === 'spell' ? 'New Spell' : (isAura ? 'New Aura Action' : 'New Action'),
          type: itemType
        };
        if (itemType === 'npcAction') itemData.system = { auraAction: isAura };
        const [created] = await this.actor.createEmbeddedDocuments('Item', [itemData]);
        created?.sheet?.render(true);
        this.render();
      });

      const syncInactiveTabInputs = () => {
        html.find('.tab[data-group="primary"]').each((_, tab) => {
          const isActive = tab.classList.contains('active');
          tab.querySelectorAll('input[name], select[name], textarea[name]').forEach((input) => {
            const requiresEditMode = input.name.startsWith('system.languagesKnown.');
            input.disabled = !isActive || (requiresEditMode && !this._editMode);
          });
        });
      };
      syncInactiveTabInputs();
      html.find('.save-roll').click(this._onSaveRoll.bind(this));
      html.find('.attribute-check-roll').click(this._onAttributeCheckRoll.bind(this));
      html.find('.skill-display-roll').click(this._onSkillRoll.bind(this));
      html.find('.rest-button').click(this._onRest.bind(this));
      html.find('.skill-favorite-toggle').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const skillKey = event.currentTarget.dataset.skill;
        if (!skillKey) return;
        const favorites = Array.isArray(this.actor.flags?.['d100-system']?.favoriteSkills)
          ? [...this.actor.flags['d100-system'].favoriteSkills]
          : [];
        const nextFavorites = favorites.includes(skillKey)
          ? favorites.filter((key) => key !== skillKey)
          : [...favorites, skillKey];
        await this.actor.setFlag('d100-system', 'favoriteSkills', nextFavorites);
        this.render();
      });
      html.find('.skill-display-roll').on('dragstart', (event) => {
        const button = event.currentTarget;
        const dragData = {
          type: 'd100SkillRoll',
          actorId: this.actor.id,
          skillKey: button.dataset.skill,
          skillLabel: button.dataset.skillLabel || skillLabels[button.dataset.skill] || button.dataset.skill
        };
        event.originalEvent?.dataTransfer?.setData('text/plain', JSON.stringify(dragData));
        event.originalEvent?.dataTransfer?.setData('application/json', JSON.stringify(dragData));
      });
      html.find('.profession-item-button').click((event) => {
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (item) {
          item.sheet?.render(true);
        }
      });
      html.find('.item-list-entry').click((event) => {
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (item) item.sheet?.render(true);
      });
      html.find('.item-list-entry').each((_, entry) => {
        if (entry.parentElement.classList.contains('item-list-entry-wrapper')) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'item-list-entry-wrapper';
        entry.parentElement.insertBefore(wrapper, entry);
        wrapper.appendChild(entry);
        const item = this.actor.items.get(entry.dataset.itemId);
        const isGear = ['gear', 'armor', 'weapon'].includes(item?.type);
        const inEquippedBlock = !!entry.closest('.equipped-items-block');
        const equipped = item?.system?.equipped !== false;
        const isConsumable = isGear && item.system?.category === 'consumable';
        const isMagicItem = isGear && item.system?.category === 'magic_item';
        const isBodyArmor = item?.type === 'armor' && item.system?.armorType !== 'shield';
        const armorWeight = isBodyArmor ? String(item.system?.armorWeight ?? 'cloth').trim().toLowerCase() : null;
        const blockedByStrength = isBodyArmor && !equipped && !canActorWearArmorWeight(this.actor, armorWeight);
        const equipTitle = blockedByStrength
          ? `Needs Strength ${ARMOR_WEIGHT_MIN_STRENGTH[armorWeight] ?? 0}+ to wear ${ARMOR_WEIGHT_LABELS[armorWeight] ?? armorWeight} armor`
          : (equipped ? 'Unequip item' : 'Equip item');
        wrapper.insertAdjacentHTML('beforeend', `
          ${isGear && !isConsumable ? `<button type="button" class="item-list-equip ${blockedByStrength ? 'is-blocked' : ''}" data-item-id="${item.id}" data-equipped="${equipped}" title="${equipTitle}" aria-label="${equipTitle}"><i class="fas fa-${equipped ? 'toggle-on' : 'toggle-off'}"></i></button>` : ''}
          ${isConsumable ? `<input type="number" class="item-quantity" data-item-id="${item.id}" value="${Math.max(0, Number(item.system?.quantity) || 0)}" min="0" aria-label="${item.name} quantity" /><button type="button" class="item-list-use" data-item-id="${item.id}" title="Use item" aria-label="Use ${item.name}">Use</button>` : ''}
          ${isMagicItem ? `<button type="button" class="item-list-magic-use" data-item-id="${item.id}" title="Use magic item" aria-label="Use ${item.name}">Use</button>` : ''}
          <button type="button" class="item-list-description" data-item-id="${item.id}" title="Send description to chat" aria-label="Send ${item.name} description to chat"><i class="fas fa-comment"></i></button>
          ${inEquippedBlock ? '' : `<button type="button" class="item-list-remove" data-item-id="${entry.dataset.itemId}" title="Remove item" aria-label="Remove ${entry.textContent.trim()}"><i class="fas fa-trash"></i></button>`}
        `);
      });
      html.find('.item-quantity').change(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const quantity = Math.max(0, Number(event.currentTarget.value) || 0);
        if (quantity === 0) await this.actor.deleteEmbeddedDocuments('Item', [item.id]);
        else await item.update({ 'system.quantity': quantity });
        this.render();
      });
      html.find('.item-list-use').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;

        const quantity = Math.max(0, Number(item.system?.quantity) || 0);
        if (quantity <= 0) return;
        const dice = String(item.system?.consumableDice ?? '').trim();
        const effect = item.system?.consumableEffect === 'healing' ? 'Healing' : 'Damage';
        const damageType = String(item.system?.damageType ?? '').trim();
        const description = String(item.system?.description ?? '').trim();
        let rollSummary = '';
        const messageRolls = [];
        if (dice) {
          const roll = await new Roll(parseDiceExpression(dice)).evaluate();
          messageRolls.push(roll);
          const label = effect === 'Healing' ? 'Healing' : `${damageType.charAt(0).toUpperCase() + damageType.slice(1)} Damage`;
          rollSummary = `<p><strong>${label}:</strong> ${roll.total} (${parseDiceExpression(dice)})</p>${buildApplyEffectButton(roll.total, effect === 'Healing' ? 'healing' : damageType)}`;
        }
        const areaButton = item.system?.areaOfEffect
          ? `<p>${areaTemplateButton(item.system?.areaColor, item.system?.areaSize, item.system?.areaShape, true, item.system?.areaRayLength, item.system?.areaRayWidth)}</p>`
          : '';
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Consumable',
            bodyHtml: `${rollSummary}${description ? `<p>${renderChatText(description, this.actor)}</p>` : ''}${areaButton}${itemEffectsChatContent(item, this.actor)}`
          }),
          rolls: messageRolls
        });

        if (quantity === 1) await this.actor.deleteEmbeddedDocuments('Item', [item.id]);
        else await item.update({ 'system.quantity': quantity - 1 });
        this.render();
      });
      html.find('.item-list-magic-use').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;

        const effect = item.system?.magicItemEffect ?? 'none';
        const dice = String(item.system?.magicItemDice ?? '').trim();
        const damageType = String(item.system?.damageType ?? '').trim();
        const description = String(item.system?.description ?? '').trim();
        const resourceCost = Math.max(0, Number(item.system?.resourceCost) || 0);
        const currentResource = Math.max(0, Number(this.actor.system.resource?.value) || 0);
        const resourceType = String(this.actor.system.resource?.type ?? 'resource').replace(/^./, (character) => character.toUpperCase());
        if (currentResource < resourceCost) {
          ui.notifications.warn(`Not enough ${resourceType} to use ${item.name}.`);
          return;
        }
        const nextResource = Math.max(0, currentResource - resourceCost);
        let rollSummary = '';
        const messageRolls = [];
        if (effect !== 'none' && dice) {
          const roll = await new Roll(parseDiceExpression(dice)).evaluate();
          messageRolls.push(roll);
          const label = effect === 'healing' ? 'Healing' : `${damageType.charAt(0).toUpperCase() + damageType.slice(1)} Damage`;
          rollSummary = `<p><strong>${label}:</strong> ${roll.total} (${parseDiceExpression(dice)})</p>${buildApplyEffectButton(roll.total, effect === 'healing' ? 'healing' : damageType)}`;
        }
        if (resourceCost > 0) await this.actor.update({ 'system.resource.value': nextResource });
        const areaButton = item.system?.areaOfEffect
          ? `<p>${areaTemplateButton(item.system?.areaColor, item.system?.areaSize, item.system?.areaShape, true, item.system?.areaRayLength, item.system?.areaRayWidth)}</p>`
          : '';
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Magic Item',
            bodyHtml: `${resourceCost > 0 ? `<p><strong>${resourceType} spent:</strong> ${resourceCost} (${currentResource} → ${nextResource})</p>` : ''}${rollSummary}${description ? `<p>${renderChatText(description, this.actor)}</p>` : ''}${areaButton}${itemEffectsChatContent(item, this.actor)}`
          }),
          rolls: messageRolls
        });
        this.render();
      });
      html.find('.item-list-description').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        const tier = Math.max(0, Number(item.system?.tier) || 0);
        const gold = Math.max(0, Number(item.system?.gold) || 0);
        const silver = Math.max(0, Number(item.system?.silver) || 0);
        const copper = Math.max(0, Number(item.system?.copper) || 0);
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: `Tier ${tier} · ${gold}g ${silver}s ${copper}c`,
            bodyHtml: description ? renderChatText(description, this.actor) : 'No description supplied.'
          })
        });
      });
      html.find('.item-list-equip').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item || !['gear', 'armor', 'weapon'].includes(item.type)) return;

        const shouldEquip = event.currentTarget.dataset.equipped !== 'true';
        const isBodyArmor = item.type === 'armor' && item.system?.armorType !== 'shield';
        if (shouldEquip && isBodyArmor) {
          const weight = String(item.system?.armorWeight ?? 'cloth').trim().toLowerCase();
          if (!canActorWearArmorWeight(this.actor, weight)) {
            const minStrength = ARMOR_WEIGHT_MIN_STRENGTH[weight] ?? 0;
            ui.notifications.warn(`${this.actor.name} needs Strength ${minStrength}+ to wear ${ARMOR_WEIGHT_LABELS[weight] ?? weight} armor.`);
            return;
          }
        }
        await item.update({ 'system.equipped': shouldEquip });
        if (!shouldEquip && this.actor.flags?.['d100-system']?.activeShieldId === item.id) {
          await this.actor.unsetFlag('d100-system', 'activeShieldId');
        }
        this.render();
      });
      html.find('.item-list-remove').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        await this.actor.deleteEmbeddedDocuments('Item', [item.id]);
        this.render();
      });
      html.find('.unequipped-item-tab').click((event) => {
        const category = event.currentTarget.dataset.category;
        this._activeUnequippedItemTab = category;
        html.find('.unequipped-item-tab').each((_, button) => {
          button.classList.toggle('active', button.dataset.category === category);
        });
        html.find('.unequipped-item-panel').each((_, panel) => {
          panel.classList.toggle('active', panel.dataset.categoryPanel === category);
        });
      });
      html.find('.consumable-item-tab').click((event) => {
        const category = event.currentTarget.dataset.consumableCategory;
        this._activeConsumableItemTab = category;
        html.find('.consumable-item-tab').each((_, button) => {
          button.classList.toggle('active', button.dataset.consumableCategory === category);
        });
        html.find('.consumable-item-panel').each((_, panel) => {
          panel.classList.toggle('active', panel.dataset.consumableCategoryPanel === category);
        });
      });
      html.find('[data-edit-toggle]').change((event) => {
        this._editMode = event.currentTarget.checked;
        this.render();
      });
      // Native <details> "toggle" events fire for reasons beyond a genuine user click
      // (e.g. spuriously during a full sheet re-render, which happens on every field
      // change) — relying on that event to persist open/closed state caused panels to
      // randomly collapse whenever any field on the sheet was edited. Instead, bind a
      // click handler directly to each <summary> and drive the open state ourselves,
      // so state only ever changes from an actual click on that summary.
      const bindCollapsiblePanel = (selector, stateKey) => {
        html.find(`${selector} > summary`).on('click', (event) => {
          event.preventDefault();
          const details = event.currentTarget.closest('details');
          if (!details) return;
          const next = !details.open;
          details.open = next;
          this[stateKey] = next;
        });
      };
      bindCollapsiblePanel('.equipped-items-block', '_equippedItemsOpen');
      bindCollapsiblePanel('.unequipped-items-block', '_unequippedItemsOpen');
      bindCollapsiblePanel('.consumable-items-block', '_consumableItemsOpen');
      bindCollapsiblePanel('.misc-items-block', '_miscItemsOpen');
      bindCollapsiblePanel('.combat-vitals-block', '_combatVitalsOpen');
      bindCollapsiblePanel('.npc-actions-block', '_npcActionsOpen');
      bindCollapsiblePanel('.weapon-technique-block', '_weaponTechniqueOpen');
      bindCollapsiblePanel('.combat-equipment-block', '_combatEquipmentOpen');
      bindCollapsiblePanel('.combat-spell-block', '_combatSpellsOpen');
      html.find('.sheet-tabs .item').click(() => {
        setTimeout(syncInactiveTabInputs, 0);
      });
      html.find('.vital-field').change(async (event) => {
        const path = event.currentTarget.dataset.vitalPath;
        if (!path) return;

        let value = Number(event.currentTarget.value);
        if (!Number.isFinite(value)) value = 0;

        if (path === 'system.health.value') {
          value = Math.max(0, Math.min(value, Number(this.actor.system.health?.max) || 0));
        } else if (path === 'system.resource.value') {
          value = Math.max(0, Math.min(value, Number(this.actor.system.resource?.max) || 0));
        }

        await this.actor.update({ [path]: value });
        this.render();
      });
      html.find('.reaction-toggle').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const combatantId = event.currentTarget.dataset.combatantId;
        const combatant = game.combat?.combatants.get(combatantId);
        if (!combatant) return;
        const current = !!combatant.flags?.['d100-system']?.reactionUsed;
        await combatant.update({ 'flags.d100-system.reactionUsed': !current });
        await syncReactionUsedIndicator(combatant);
        this.render();
      });
      html.find('.skill-talent-row').click((event) => {
        const itemId = event.currentTarget.dataset.talentId;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        const tier = Number(item.system?.tier) || 1;
        const usesPerDay = Number(item.system?.usesPerDay) || 0;
        const actionTypeLabel = getActionTypeLabel(item.system?.actionType);
        const actorRef = this.actor;

        new Dialog({
          title: item.name || 'Talent',
          content: `
            <div class="d100-system">
              <p class="skill-talent-dialog-meta">Tier ${tier} · ${actionTypeLabel}${usesPerDay ? ` · ${usesPerDay}/day` : ''}</p>
              ${description ? `<p class="skill-talent-dialog-description">${renderChatText(description, actorRef)}</p>` : '<p>No description supplied.</p>'}
            </div>
          `,
          buttons: {
            send: {
              label: 'Send to Chat',
              callback: async () => {
                await ChatMessage.create({
                  speaker: ChatMessage.getSpeaker({ actor: actorRef }),
                  content: buildDescriptionChatCard({
                    actor: actorRef,
                    title: item.name,
                    subtitle: `Talent · Tier ${tier} · ${actionTypeLabel}${usesPerDay ? ` · ${usesPerDay}/day` : ''}`,
                    bodyHtml: `${description ? renderChatText(description, actorRef) : ''}${configuredAreaButton(item.system)}${itemEffectsChatContent(item, actorRef)}`
                  })
                });
              }
            },
            close: { label: 'Close' }
          },
          default: 'close'
        }, { classes: ['dialog', 'd100-system'] }).render(true);
      });
      html.find('.skill-talent-row').on('contextmenu', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.talentId;
        const item = this.actor.items.get(itemId);
        if (!item || item.type !== 'talent') return;

        await this.actor.deleteEmbeddedDocuments('Item', [item.id]);
      html.on('click', '[data-d100-area-template]', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await placeAreaTemplate({
          color: event.currentTarget.dataset.areaColor,
          size: event.currentTarget.dataset.areaSize,
          rayLength: event.currentTarget.dataset.areaRayLength,
          rayWidth: event.currentTarget.dataset.areaRayWidth,
          shape: event.currentTarget.dataset.areaConfigured === 'true' ? event.currentTarget.dataset.areaShape : ''
        });
      });
        this.render();
      });
      html.find('.skill-talent-slot').on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      }).on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      }).on('drop', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const slot = event.currentTarget;
        const skillKey = slot.dataset.skill;
        const milestone = Number(slot.dataset.milestone) || 0;
        const maxTier = Number(slot.dataset.maxTier) || 0;
        const data = getDragItemData(event);
        if (!data || !skillKey || !milestone) return;

        let item = typeof Item.fromDropData === 'function' ? await Item.fromDropData(data) : null;
        if (!item && data.uuid) item = await fromUuid(data.uuid);
        if (!item || item.type !== 'talent') return;

        const talentTier = Math.max(1, Number(item.system?.tier) || 1);
        if (talentTier > maxTier) {
          ui.notifications.warn(`The Skill ${milestone} Talent slot accepts only Tiers 1-${maxTier}.`);
          return;
        }

        const existingTalents = [...this.actor.items].filter((actorItem) => actorItem.type === 'talent'
          && String(actorItem.system?.skill ?? '').trim() === skillKey
          && actorItem.id !== item.id);
        const unlockedSlots = [3, 6, 9].filter((value) => (Number(this.actor.system.skills?.[skillKey]) || 0) >= value);
        if (existingTalents.some((actorItem) => Number(actorItem.system?.talentSlot) === milestone)) {
          ui.notifications.warn(`The Skill ${milestone} Talent slot is already occupied.`);
          return;
        }
        if (existingTalents.length >= unlockedSlots.length) {
          ui.notifications.warn(`${skillLabels[skillKey] ?? 'This skill'} has no open Talent slots.`);
          return;
        }

        if (!item.parent || item.parent !== this.actor) {
          const created = await this.actor.createEmbeddedDocuments('Item', [item.toObject()]);
          item = created[0];
        }
        await item.update({ 'system.skill': skillKey, 'system.talentSlot': milestone });
        this.render();
      });
      html.find('.weapon-display-row').click((event) => {
        const target = event.target;
        if (target.closest('button')) return;
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (item) {
          item.sheet?.render(true);
        }
      });

      html.find('.magic-skill-tab').click((event) => {
        const skillKey = event.currentTarget.dataset.skill;
        this._activeMagicSkillTab = skillKey;

        html.find('.magic-skill-tab').each((_, element) => {
          element.classList.toggle('active', element.dataset.skill === skillKey);
        });
        html.find('.magic-skill-panel').each((_, element) => {
          element.classList.toggle('active', element.dataset.skillPanel === skillKey);
        });
      });
      html.find('.spell-table-row').click((event) => {
        if (event.target.closest('button')) return;
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (item) item.sheet?.render(true);
      }).on('contextmenu', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this._editMode) return;
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        if (item.type === 'spell') {
          // Was previously just clearing the spell's School field, which doesn't actually
          // remove it from the Spell table (that's filtered by item type, not by whether a
          // School is set) — the spell stayed fully intact on the actor with a blank
          // School, which is exactly what caused it to keep showing up grouped under
          // "Unknown School" everywhere it's displayed. Delete it outright instead, which
          // is what "right-click to remove" actually promises — confirming first, since
          // unlike the old behavior this is now a genuinely irreversible action.
          const confirmed = await Dialog.confirm({
            title: 'Remove Spell',
            content: `<p>Permanently remove <strong>${item.name}</strong> from this character?</p>`,
            defaultYes: false
          });
          if (!confirmed) return;
          await item.delete();
        } else {
          await item.update({ 'system.category': 'misc', 'system.skill': '' });
        }
        this.render();
      });

      html.find('.npc-action-row').click((event) => {
        if (event.target.closest('button')) return;
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (item) item.sheet?.render(true);
      }).on('contextmenu', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this._editMode) return;
        const itemId = event.currentTarget.dataset.itemId;
        if (itemId) await this.actor.deleteEmbeddedDocuments('Item', [itemId]);
        this.render();
      });
      html.find('.npc-action-use').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        try {
          const item = this.actor.items.get(event.currentTarget.dataset.itemId);
          if (!item) return;

          let skillCheck = null;
          if (item.system?.requiresCheck) {
            // Songs/Swords a Condition grants are a guaranteed, automatic contribution to
            // the roll, not just a pre-filled suggestion — the fields below default to 0
            // (an additional, voluntary amount on top) rather than the Condition's value.
            const conditionBonus = calculateConditionOwnRollBonus(this.actor);
            const allowedAttributes = ['strength', 'toughness', 'observation', 'reflex', 'majesty'];
            const attributeOptions = allowedAttributes
              .map((value) => `<option value="${value}">${attributeLabels[value] ?? value}</option>`)
              .join('');

            const chosen = await new Promise((resolve) => {
              new Dialog({
                title: `Attribute Check: ${item.name}`,
                content: `
                  <div class="d100-system">
                    <form>
                      <div class="form-group">
                        <label>Attribute</label>
                        <select name="attribute">${attributeOptions}</select>
                      </div>
                      <div class="form-group">
                        <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                        <input type="number" name="songs" value="0" min="0" />
                      </div>
                      <div class="form-group">
                        <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                        <input type="number" name="swords" value="0" min="0" />
                      </div>
                    </form>
                  </div>
                `,
                buttons: {
                  roll: {
                    label: 'Roll d100',
                    callback: (dialogHtml) => {
                      const root = dialogHtml?.[0] ?? dialogHtml;
                      const form = root?.querySelector ? root.querySelector('form') : root;
                      const formData = new foundry.applications.ux.FormDataExtended(form);
                      resolve(formData.object);
                    }
                  }
                },
                default: 'roll',
                close: () => resolve(null)
              }, { classes: ['dialog', 'd100-system'] }).render(true);
            });

            if (!chosen) return;

            const attributeKey = chosen.attribute ?? allowedAttributes[0];
            const attributeLabel = attributeLabels[attributeKey] ?? attributeKey;
            const songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
            const swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
            const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 0;
            // NPCs have no individual Skill values, so a "Skill Check"-type action uses a
            // flat Skill Bonus set directly on the action instead of the usual attribute
            // check's attribute-added-twice formula.
            const isSkillCheck = String(item.system?.checkType ?? 'attribute').trim().toLowerCase() === 'skill';
            const checkBonus = isSkillCheck ? (Number(item.system?.checkBonus) || 0) : attributeValue;
            const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + checkBonus + songs - swords));
            const roll = await new Roll('1d100').evaluate();
            const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);

            skillCheck = {
              attributeLabel,
              attributeValue,
              isSkillCheck,
              checkBonus,
              songs,
              swords,
              targetNumber,
              roll,
              degreeInfo
            };
          }

          const executed = await executeNpcAction(this.actor, item, { skillCheck });
          if (!executed) ui.notifications.warn(`${item.name} could not be used (it may still be recharging).`);
          this.render();
        } catch (error) {
          console.error('Songs & Swords | NPC Action roll failed', error);
          ui.notifications.error('Something went wrong rolling that NPC Action. See console (F12) for details.');
        }
      });
      html.find('.npc-feature-chat').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Feature',
            bodyHtml: `${description ? renderChatText(description, this.actor) : 'No description supplied.'}${configuredAreaButton(item.system)}${itemEffectsChatContent(item, this.actor)}`
          })
        });
      });
      html.find('.npc-feature-open').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        item?.sheet?.render(true);
      });
      // Category Traits are shared by reference for their *source* (a uuid pointing at
      // one Trait item that every NPC of this category draws from), but the actual Name
      // and Description shown and used here already live independently in this NPC's
      // own system.categoryTraitChoices (a snapshot copied in at the moment this choice
      // was made, not a live read of the source item) — so editing them directly here,
      // in place, never touches the shared item and never creates a new one. Only the
      // reference uuid itself is left untouched, for provenance.
      html.find('.category-trait-name-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.name`]: event.currentTarget.value });
      });
      html.find('.category-trait-description-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.description`]: event.currentTarget.value });
      });
      // Area of Effect fields — same reasoning as name/description above: this NPC's own
      // independent copy, editable here without touching the Category's pool entry or
      // the original Trait item.
      html.find('.category-trait-area-of-effect-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.areaOfEffect`]: event.currentTarget.checked });
        this.render();
      });
      html.find('.category-trait-area-shape-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.areaShape`]: event.currentTarget.value });
      });
      html.find('.category-trait-area-size-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.areaSize`]: Math.max(1, Math.floor(Number(event.currentTarget.value) || 1)) });
      });
      html.find('.category-trait-area-color-field').on('change', async (event) => {
        const bucketKey = event.currentTarget.dataset.bucketKey;
        if (!bucketKey) return;
        await this.actor.update({ [`system.categoryTraitChoices.${bucketKey}.areaColor`]: event.currentTarget.value });
      });
      html.find('.category-trait-chat').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const uuid = event.currentTarget.dataset.entryUuid;
        if (!uuid) return;
        const choices = this.actor.system.categoryTraitChoices ?? {};
        const choice = Object.values(choices).find((entry) => entry?.uuid === uuid);
        if (!choice) return;
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: choice.name,
            subtitle: 'Category Trait',
            bodyHtml: choice.description ? renderChatText(choice.description, this.actor) : 'No description supplied.'
          })
        });
      });
      html.find('.category-trait-choice-row').on('contextmenu', (event) => {
        event.preventDefault();
        event.stopPropagation();
        ui.notifications.info('Category Traits are chosen automatically based on level. Edit the Category item to change what it offers.');
      });
      html.find('.npc-category-traits-block').on('dragover', (event) => {
        event.preventDefault();
        event.stopPropagation();
      }).on('drop', (event) => {
        event.preventDefault();
        event.stopPropagation();
        ui.notifications.info('Category Traits are chosen automatically. Drag Trait items onto the Category item itself instead.');
      });
      html.find('.weapon-technique-start').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const select = event.currentTarget.closest('.weapon-technique-select-row')?.querySelector('.weapon-technique-select');
        const itemId = select?.value;
        if (!itemId) return;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        const cost = Math.max(0, Math.floor(Number(item.system?.resourceCostToBegin) || 0));
        const resource = this.actor.system.resource ?? {};
        const currentResource = Number(resource.value) || 0;
        if (cost > currentResource) {
          ui.notifications.warn(`Not enough Resource to begin ${item.name} (needs ${cost}, has ${currentResource}).`);
          return;
        }
        const updates = { 'system.activeWeaponTechnique': { itemId, stage: 1, chosenOptions: {} } };
        if (cost > 0) updates['system.resource.value'] = currentResource - cost;
        await this.actor.update(updates);
        await applyConditionToActor(this.actor, 'concentration', 1);
        this.render();
      });
      html.find('.weapon-technique-choose-option').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const stageKey = event.currentTarget.dataset.stageKey;
        const optionKey = event.currentTarget.dataset.optionKey;
        if (!stageKey || !optionKey) return;
        await this.actor.update({ [`system.activeWeaponTechnique.chosenOptions.${stageKey}`]: optionKey });
        this.render();
      });
      html.find('.weapon-technique-advance').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const state = this.actor.system.activeWeaponTechnique ?? {};
        const item = state.itemId ? this.actor.items.get(state.itemId) : null;
        if (!item) return;
        const currentStage = Math.min(3, Math.max(1, Number(state.stage) || 1));
        if (currentStage >= 3) return;
        const stageData = item.system?.stages?.[String(currentStage)] ?? {};
        const cost = Math.max(0, Math.floor(Number(stageData.resourceCostToAdvance) || 0));
        const resource = this.actor.system.resource ?? {};
        const currentResource = Number(resource.value) || 0;
        if (cost > currentResource) {
          ui.notifications.warn(`Not enough Resource to advance (needs ${cost}, has ${currentResource}).`);
          return;
        }
        const updates = {
          'system.activeWeaponTechnique.stage': currentStage + 1
        };
        if (cost > 0) updates['system.resource.value'] = currentResource - cost;
        await this.actor.update(updates);
        this.render();
      });
      html.find('.weapon-technique-stop').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await this.actor.update({ 'system.activeWeaponTechnique': { itemId: '', stage: 1, chosenOptions: {} } });
        await removeConditionStacks(this.actor, 'concentration', null);
        this.render();
      });
      html.find('.weapon-technique-send-chat').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const stageKey = event.currentTarget.dataset.stageKey;
        if (!stageKey) return;
        const state = this.actor.system.activeWeaponTechnique ?? {};
        const item = state.itemId ? this.actor.items.get(state.itemId) : null;
        if (!item) return;
        const stageData = item.system?.stages?.[stageKey] ?? {};
        const optionKey = String((state.chosenOptions ?? {})[stageKey] ?? '');
        const option = stageData.options?.[optionKey];
        if (!option) return;
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: `${stageData.name || `Stage ${stageKey}`} · ${option.name || `Option ${optionKey}`}`,
            bodyHtml: renderChatText(option.description, this.actor)
          })
        });
      });
      html.find('.npc-feature-item-row').on('contextmenu', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this._editMode) return;
        const itemId = event.currentTarget.dataset.itemId;
        if (itemId) await this.actor.deleteEmbeddedDocuments('Item', [itemId]);
        this.render();
      });

      html.find('.spell-description').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        const empowermentDescription = String(item.system?.empowermentDescription ?? '').trim();
        const bodyParts = [
          description ? renderChatText(description, this.actor) : 'No description supplied.'
        ];
        if (empowermentDescription) {
          bodyParts.push(`<p><strong>Empowerment</strong></p>${renderChatText(empowermentDescription, this.actor)}`);
        }
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Spell',
            bodyHtml: bodyParts.join('')
          })
        });
      });
      html.find('.spell-magic-roll').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();

        const itemId = event.currentTarget.dataset.itemId;
        const skillKey = event.currentTarget.dataset.skill || 'cosmic_magic';
        const item = this.actor.items.get(itemId);
        if (!item) return;

        if (getActorActiveConditions(this.actor).some((entry) => entry.def.blocksSpellcasting)) {
          ui.notifications.warn(`${this.actor.name} cannot cast Spells while Vexed.`);
          return;
        }

        const resourceCost = Number(item.system?.resourceCost ?? 0) || 0;
        const empowermentCost = Number(item.system?.empowermentCost ?? 0) || 0;
        const empowermentDice = String(item.system?.empowermentDice ?? '').trim();
        const currentResource = Number(this.actor.system.resource?.value ?? 0) || 0;
        const resourceType = String(this.actor.system.resource?.type ?? 'resource').replace(/^./, (character) => character.toUpperCase());
        const skillLabel = skillLabels[skillKey] ?? skillKey;
        // Songs/Swords a Condition grants are a guaranteed, automatic contribution to the
        // roll, not just a pre-filled suggestion — these fields default to 0 (an
        // additional, voluntary amount on top) rather than the Condition's own value.
        const conditionBonus = calculateConditionOwnRollBonus(this.actor);
        // NPCs can have a standing default Empowerment level set on their sheet, so the
        // GM doesn't have to type the same value in on every cast — only applied when
        // this specific spell actually has Empowerment dice defined, so it doesn't
        // silently add resource cost with no benefit on a spell that has none.
        const npcDefaultEmpowermentUses = (this.actor.type === 'npc' && String(item.system?.empowermentDice ?? '').trim())
          ? Math.max(0, Math.floor(Number(this.actor.system?.defaultEmpowermentLevel) || 0))
          : 0;

        const chosen = await new Promise((resolve) => {
          new Dialog({
            title: `${item.name}: ${skillLabel} Check`,
            content: `
              <div class="d100-system">
                <form>
                  <div class="form-group">
                    <label>Attribute</label>
                    <select name="attribute">
                      <option value="observation">Observation</option>
                      <option value="majesty">Majesty</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Empowerment Uses</label>
                    <input type="number" name="empowermentUses" value="${npcDefaultEmpowermentUses}" min="0" />
                  </div>
                  <div class="form-group">
                    <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                    <input type="number" name="songs" value="0" min="0" />
                  </div>
                  <div class="form-group">
                    <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                    <input type="number" name="swords" value="0" min="0" />
                  </div>
                </form>
              </div>
            `,
            buttons: {
              roll: {
                label: 'Roll d100',
                callback: (html) => {
                  const form = html[0].querySelector('form');
                  const formData = new foundry.applications.ux.FormDataExtended(form);
                  resolve(formData.object);
                }
              }
            },
            default: 'roll',
            close: () => resolve(null)
          }, { classes: ['dialog', 'd100-system'] }).render(true);
        });

        if (!chosen) return;

        const attributeKey = chosen.attribute ?? 'observation';
        const empowermentUses = Math.max(0, Number(chosen.empowermentUses) || 0);
        const songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
        const swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
        // NPCs don't track/spend Resource for casting the way Player Characters do —
        // ignoring the cost here means it's never deducted and can never block a cast
        // for insufficient Resource, which otherwise could easily happen for an NPC
        // whose resource pool isn't being actively managed the way a player's is.
        const isNpcCaster = this.actor.type === 'npc';
        const totalCost = isNpcCaster ? 0 : (resourceCost + (empowermentUses * empowermentCost));
        const nextResource = Math.max(0, currentResource - totalCost);

        if (!isNpcCaster && currentResource < totalCost) {
          ui.notifications.warn(`Not enough ${resourceType} to cast ${item.name}.`);
          return;
        }

        const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 0;
        // NPCs have no individual Skill values — they use one flat Magic Skill Bonus for
        // every spell school instead of a per-skill value from system.skills.
        const skillValue = this.actor.type === 'npc'
          ? (Number(this.actor.system.magicSkillBonus) || 0)
          : (Number(this.actor.system.skills[skillKey]) || 0);
        const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songs - swords));
        const roll = await new Roll('1d100').evaluate();
        const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);

        await this.actor.update({ 'system.resource.value': nextResource });

        if (item.system?.concentration) {
          await applyConditionToActor(this.actor, 'concentration', 1);
        }

        const description = String(item.system?.description ?? '').trim();
        const empowermentDescription = String(item.system?.empowermentDescription ?? '').trim();
        const magicSkillValue = skillValue;
        const damageHealingExpression = buildEmpoweredDiceExpression(item.system?.damageHealing ?? '', empowermentDice, empowermentUses, magicSkillValue);
        const empowered = empowermentUses > 0;

        let damageRollSummary = '';
        const messageRolls = [roll];
        if (damageHealingExpression) {
          const spellDamageType = String(item.system?.damageType ?? 'healing').trim() || 'healing';
          const spellEffectLabel = spellDamageType === 'healing' ? 'Healing' : `${spellDamageType.charAt(0).toUpperCase() + spellDamageType.slice(1)} Damage`;
          const damageRoll = await new Roll(damageHealingExpression).evaluate();
          messageRolls.push(damageRoll);
          const trackInfo = (spellDamageType === 'healing' && item.system?.trackHealing)
            ? { healer: this.actor.name, source: item.name }
            : null;
          damageRollSummary = `
            <p class="d100-chat-card-text"><strong>${spellEffectLabel} Roll:</strong> ${damageRoll.total} (${damageHealingExpression})</p>
            ${buildApplyEffectButton(damageRoll.total, spellDamageType, trackInfo)}
          `;
        }

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `
            <div class="d100-chat-card">
              <div class="d100-chat-card-header">
                <img src="${this.actor.img || 'icons/svg/mystery-man.svg'}" alt="${this.actor.name}" />
                <div class="d100-chat-card-header-text">
                  <span class="d100-chat-card-title">${item.name}</span>
                  <span class="d100-chat-card-subtitle">${this.actor.name} · ${skillLabel}</span>
                </div>
              </div>
              <div class="d100-chat-card-body">
                <p class="d100-chat-card-breakdown">${attributeLabels[attributeKey] ?? attributeKey} · TN ${targetNumber} (${attributeValue}×10 + ${skillValue} + ${songs} Songs - ${swords} Swords)</p>
                <div class="d100-chat-card-result outcome-${degreeInfo.type}">
                  <span class="d100-chat-card-roll-total">${roll.total}</span>
                  <span class="d100-chat-card-outcome-label">${degreeInfo.label}</span>
                </div>
                ${isNpcCaster ? '' : `<p class="d100-chat-card-breakdown"><strong>${resourceType} spent:</strong> ${totalCost} (${resourceCost} base + ${empowermentUses * empowermentCost} empowerment; ${currentResource} → ${nextResource})</p>`}
                ${empowered && empowermentDice ? `<p class="d100-chat-card-breakdown"><strong>Empowerment Dice Added:</strong> ${empowermentDice} × ${empowermentUses}</p>` : ''}
                ${damageRollSummary}
                ${skillTalentsChatContent(this.actor, skillKey)}
                ${description ? `<details><summary>Description</summary><p>${renderChatText(description, this.actor, { degreeInfo, empowermentUses })}</p></details>` : ''}
                ${empowered && empowermentDescription ? `<details><summary>Empowerment</summary><p>${renderChatText(empowermentDescription, this.actor, { degreeInfo, empowermentUses })}</p></details>` : ''}
                ${configuredAreaButton(item.system)}
                ${itemEffectsChatContent(item, this.actor)}
              </div>
            </div>
          `,
          rolls: messageRolls
        });
      });

      html.find('.spell-drop-zone').on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      }).on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      }).on('drop', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const skillKey = event.currentTarget.dataset.skill;
        const data = getDragItemData(event);
        if (!data) return;

        let item;
        if (typeof Item.fromDropData === 'function') {
          item = await Item.fromDropData(data);
        }
        if (!item && data.uuid) {
          item = await fromUuid(data.uuid);
        }
        if (!item) return;
        const isSpell = item.type === 'spell';
        const isMagicItem = item.type === 'gear' && String(item.system?.category ?? '').trim() === 'magic_item';
        if (!isSpell && !isMagicItem) return;
        const isNpcSpellDrop = this.actor.type === 'npc';

        if (!isNpcSpellDrop) {
          const maxTier = getMaxSpellTier(this.actor.system.skills?.[skillKey]);
          const itemTier = Math.max(0, Number(item.system?.tier) || 0);
          if (itemTier > maxTier) {
            ui.notifications.warn(`${skillLabels[skillKey] ?? 'Magic'} ${Number(this.actor.system.skills?.[skillKey]) || 0} can only add spells up to Tier ${maxTier}.`);
            return;
          }

          const skillValue = Math.max(0, Number(this.actor.system.skills?.[skillKey]) || 0);
          const assignedItems = [...this.actor.items].filter((actorItem) => {
            const actorItemIsMagic = actorItem.type === 'spell'
              || (actorItem.type === 'gear' && String(actorItem.system?.category ?? '').trim() === 'magic_item');
            const assignedSkill = String(actorItem.type === 'spell'
              ? (actorItem.system?.magicSkill ?? '')
              : (actorItem.system?.skill ?? '')).trim();
            return actorItemIsMagic && assignedSkill === skillKey && actorItem.id !== item.id;
          });
          if (assignedItems.length >= skillValue) {
            ui.notifications.warn(`${skillLabels[skillKey] ?? 'Magic'} can list only ${skillValue} spell${skillValue === 1 ? '' : 's'}.`);
            return;
          }
        }

        if (!item.parent || item.parent !== this.actor) {
          const created = await this.actor.createEmbeddedDocuments('Item', [item.toObject()]);
          item = created[0];
        }

        if (isNpcSpellDrop) {
          this.render();
          return;
        }

        if (item && (item.type === 'spell' || item.type === 'gear')) {
          const itemMagicSkill = String(item.type === 'spell'
            ? (item.system?.magicSkill ?? '')
            : (item.system?.skill ?? '')).trim();

          if (itemMagicSkill && itemMagicSkill !== skillKey) {
            return;
          }

          const updates = {
            'system.tier': Number(item.system?.tier ?? 0) || 0
          };

          if (item.type === 'spell') {
            updates['system.magicSkill'] = skillKey;
          } else {
            updates['system.category'] = 'magic_item';
            updates['system.skill'] = skillKey;
          }

          await item.update(updates);
          this.render();
        }
      });

      html.find('.weapon-unequip').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        await item.update({ 'system.equipped': false });
        this.render();
      });
      html.find('.break-points-increase, .break-points-decrease').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        const tier = Math.max(0, Number(item.system?.tier) || 0);
        const maxBreakPoints = 5 + 5 * tier;
        const current = Number(item.system?.breakPoints ?? 0) || 0;
        const delta = event.currentTarget.classList.contains('break-points-increase') ? 1 : -1;
        const next = Math.max(0, Math.min(maxBreakPoints, current + delta));
        if (next === current) return;
        await item.update({ 'system.breakPoints': next });
        this.render();
      });
      html.find('.weapon-description').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Weapon',
            bodyHtml: description ? renderChatText(description, this.actor) : 'No description supplied.'
          })
        });
      });
      html.find('.gear-description').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;

        const description = String(item.system?.description ?? '').trim();
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Gear',
            bodyHtml: description ? renderChatText(description, this.actor) : 'No description supplied.'
          })
        });
      });
      html.find('.shield-block').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const shield = this.actor.items.get(event.currentTarget.dataset.itemId);
        const isShield = shield?.type === 'gear' && String(shield.system?.category ?? '').trim() === 'shield'
          || shield?.type === 'armor' && shield.system?.armorType === 'shield';
        if (!shield || !isShield || shield.system?.equipped === false) return;
        if (isItemBroken(shield)) {
          ui.notifications.warn(`${shield.name} is Broken and cannot be used.`);
          return;
        }

        // Songs/Swords a Condition grants are a guaranteed, automatic contribution to the
        // roll, not just a pre-filled suggestion — these fields default to 0 (an
        // additional, voluntary amount on top) rather than the Condition's own value.
        const conditionBonus = calculateConditionOwnRollBonus(this.actor);

        const chosen = await new Promise((resolve) => {
          new Dialog({
            title: `Block: ${shield.name}`,
            content: `
              <div class="d100-system">
                <form>
                  <div class="form-group"><label>Attribute</label><select name="attribute"><option value="strength">Strength</option><option value="toughness">Toughness</option><option value="observation">Observation</option><option value="reflex">Reflex</option><option value="majesty">Majesty</option></select></div>
                  <div class="form-group"><label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label><input type="number" name="songs" value="0" min="0" /></div>
                  <div class="form-group"><label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label><input type="number" name="swords" value="0" min="0" /></div>
                </form>
              </div>
            `,
            buttons: {
              roll: {
                label: 'Roll d100',
                callback: (html) => resolve(new foundry.applications.ux.FormDataExtended(html[0].querySelector('form')).object)
              }
            },
            default: 'roll',
            close: () => resolve(null)
          }, { classes: ['dialog', 'd100-system'] }).render(true);
        });
        if (!chosen) return;

        const attributeKey = chosen.attribute ?? 'strength';
        const songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
        const swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
        const attributeValue = Number(this.actor.system.attributes?.[attributeKey]) || 0;
        const skillValue = Number(this.actor.system.skills?.shields) || 0;
        const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songs - swords));
        const roll = await new Roll('1d100').evaluate();
        const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);
        const succeeded = degreeInfo.type === 'success' || degreeInfo.type === 'critical-success';

        if (succeeded) {
          await this.actor.setFlag('d100-system', 'activeShieldId', shield.id);
        }
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildCheckChatCard({
            actor: this.actor,
            title: `Block: ${shield.name}`,
            breakdown: `TN ${targetNumber} (${attributeValue}×10 + ${skillValue} + ${songs} Songs - ${swords} Swords)${succeeded ? `<br>Defense increased by ${Number(shield.system?.defense) || 0} until the shield is lowered.` : ''}`,
            roll,
            degreeInfo,
            extraBodyHtml: skillTalentsChatContent(this.actor, 'shields')
          }),
          rolls: [roll]
        });
        this.render();
      });
      html.find('.shield-lower').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const shieldId = event.currentTarget.dataset.itemId;
        if (this.actor.flags?.['d100-system']?.activeShieldId !== shieldId) return;
        await this.actor.unsetFlag('d100-system', 'activeShieldId');
        this.render();
      });
      html.find('.weapon-skill-roll').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;
        if (isItemBroken(item)) {
          ui.notifications.warn(`${item.name} is Broken and cannot be used.`);
          return;
        }

        const skillKey = String(item.system?.skill ?? 'light_weapons').trim() || 'light_weapons';
        const skillLabel = skillLabels[skillKey] ?? skillKey;
        const allowedAttributes = ['strength', 'toughness', 'observation', 'reflex', 'majesty'];
        const attributeOptions = allowedAttributes
          .map((value) => `<option value="${value}">${attributeLabels[value] ?? value}</option>`)
          .join('');

        const isMeleeAttack = skillKey !== 'ranged_weapons';
        const targetedActors = [...(game.user?.targets ?? [])].map((token) => token.actor).filter(Boolean);
        // Two separate sources of automatic Songs/Swords, both guaranteed contributions
        // rather than editable suggestions: the target's own Conditions (e.g. Prone
        // giving melee attackers Songs), and the attacker's own Conditions (e.g. Blinded
        // giving themselves Swords on their own Attack Checks) — summed together here.
        const targetConditionBonus = targetedActors.reduce((totals, targetActor) => {
          const bonus = calculateAttackerConditionBonus(targetActor, { isMelee: isMeleeAttack });
          return { songs: totals.songs + bonus.songs, swords: totals.swords + bonus.swords };
        }, { songs: 0, swords: 0 });
        const ownConditionBonus = calculateConditionOwnRollBonus(this.actor);
        const totalConditionBonus = {
          songs: targetConditionBonus.songs + ownConditionBonus.songs,
          swords: targetConditionBonus.swords + ownConditionBonus.swords
        };

        const chosen = await new Promise((resolve) => {
          new Dialog({
            title: `Weapon Skill: ${item.name}`,
            content: `
              <div class="d100-system">
                <form>
                  <div class="form-group">
                    <label>Attribute</label>
                    <select name="attribute">${attributeOptions}</select>
                  </div>
                  <div class="form-group">
                    <label>Songs${totalConditionBonus.songs ? ` (+${totalConditionBonus.songs} automatic from Conditions)` : ''}</label>
                    <input type="number" name="songs" value="0" min="0" />
                  </div>
                  <div class="form-group">
                    <label>Swords${totalConditionBonus.swords ? ` (+${totalConditionBonus.swords} automatic from Conditions)` : ''}</label>
                    <input type="number" name="swords" value="0" min="0" />
                  </div>
                </form>
              </div>
            `,
            buttons: {
              roll: {
                label: 'Roll d100',
                callback: (html) => {
                  const form = html[0].querySelector('form');
                  const formData = new foundry.applications.ux.FormDataExtended(form);
                  resolve(formData.object);
                }
              }
            },
            default: 'roll',
            close: () => resolve(null)
          }, { classes: ['dialog', 'd100-system'] }).render(true);
        });

        if (!chosen) return;

        const attributeKey = chosen.attribute ?? 'strength';
        const songs = totalConditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
        const swords = totalConditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
        const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 0;
        const skillValue = Number(this.actor.system.skills[skillKey]) || 0;
        const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songs - swords));
        const roll = await new Roll('1d100').evaluate();
        const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);
        const damageDice = parseDiceExpression(item.system?.damageDice ?? item.system?.damage ?? '1d6');
        const damageFormula = skillValue > 0 ? `${damageDice} + ${skillValue}` : damageDice;
        const damageRoll = await new Roll(damageFormula).evaluate();
        const rawDamageType = String(item.system?.damageType ?? 'damage').trim() || 'damage';
        const damageType = rawDamageType.charAt(0).toUpperCase() + rawDamageType.slice(1);
        const bonusDamage = Object.entries(getWeaponDamageBonuses(item))
          .filter(([, value]) => (Number(value) || 0) !== 0)
          .map(([type, value]) => ({ type: getResistanceTypeLabel(type), rawType: type, value: Number(value) || 0 }));
        // These bonus-damage buttons are always additional to the main damageRoll.total
        // button above, which already accounts for Defense once for this attack — so
        // every one of them skips Defense rather than subtracting it again per button.
        const bonusDamageSummary = bonusDamage
          .map((bonus) => `<p class="d100-chat-card-text"><strong>${bonus.type} Damage:</strong> ${bonus.value}</p>${buildApplyEffectButton(bonus.value, bonus.rawType, null, { ignoreDefense: true, showHalfButton: false })}`)
          .join('');
        const description = String(item.system?.description ?? '').trim();

        let revealNote = '';
        const hiddenEntry = getActorActiveConditions(this.actor).find((entry) => entry.def.revealedByAttack);
        if (hiddenEntry) {
          await removeConditionStacks(this.actor, hiddenEntry.key, null);
          revealNote = `<p class="d100-chat-card-text"><em>${this.actor.name} is revealed by making an Attack Check.</em></p>`;
        }

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildCheckChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: skillLabel,
            breakdown: `TN ${targetNumber} (${attributeValue}×10 + ${skillValue} + ${songs} Songs - ${swords} Swords)`,
            roll,
            degreeInfo,
            extraBodyHtml: `
              <p class="d100-chat-card-text"><strong>${damageType} Damage:</strong> ${damageRoll.total} (${damageFormula})</p>
              ${buildApplyEffectButton(damageRoll.total, rawDamageType, null, { showHalfButton: false })}
              ${bonusDamageSummary}
              ${skillTalentsChatContent(this.actor, skillKey)}
              ${configuredAreaButton(item.system)}
              ${description ? `<details><summary>Description</summary><p>${renderChatText(description, this.actor, degreeInfo)}</p></details>` : ''}
              ${revealNote}
            `
          }),
          rolls: [roll, damageRoll]
        });
      });
      html.find('.weapon-damage-roll').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;

        const diceExpression = parseDiceExpression(item.system?.damageDice ?? item.system?.damage ?? '1d6');
        const roll = await new Roll(diceExpression).evaluate();
        const rawDamageType = String(item.system?.damageType ?? 'damage').trim().toLowerCase() || 'damage';

        // A weapon's own-type damage bonus (system.damageBonuses[its own damageType] —
        // typically from an Active Effect enchanting the weapon) is folded directly into
        // this same total and single Apply button, rather than needing a separate
        // application, since two separate applications would each independently subtract
        // the target's Defense — over-reducing the damage on the second one.
        //
        // Uses getWeaponDamageBonuses(item) — the same function the Weapon Skill roll
        // uses — which reads the bonus directly from the item's own (non-disabled) Active
        // Effects rather than the item's already-prepared system.damageBonuses value, so
        // it works correctly regardless of exactly how an effect on the weapon was set up.
        const combinedDamageBonuses = getWeaponDamageBonuses(item);
        const ownTypeBonus = Math.max(0, Math.floor(Number(combinedDamageBonuses[rawDamageType]) || 0));
        const totalAmount = roll.total + ownTypeBonus;
        const ownTypeBonusNote = ownTypeBonus ? ` + ${ownTypeBonus} (Weapon Bonus)` : '';

        // Bonuses in OTHER damage types (e.g. a flaming weapon's separate Fire damage
        // alongside its Slashing) need their own Apply buttons, since each damage type is
        // checked against Resistance separately — but Defense has already been accounted
        // for by the primary button above, so these are flagged to skip it rather than
        // subtracting it a second time.
        const otherTypeButtons = Object.entries(combinedDamageBonuses)
          .filter(([type, value]) => type !== rawDamageType && Math.floor(Number(value) || 0) > 0)
          .map(([type, value]) => buildApplyEffectButton(Math.floor(Number(value)), type, null, { ignoreDefense: true, showHalfButton: false }))
          .join('');

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildDescriptionChatCard({
            actor: this.actor,
            title: item.name,
            subtitle: 'Weapon Damage',
            bodyHtml: `<p>Damage Roll: ${roll.total} (${diceExpression})${ownTypeBonusNote} = ${totalAmount}</p>${buildApplyEffectButton(totalAmount, rawDamageType, null, { showHalfButton: false })}${otherTypeButtons}${configuredAreaButton(item.system)}`
          }),
          rolls: [roll]
        });
      });
      html.find('.profession-feature-send').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberFeatureOpen(event, 'profession');
        this._onProfessionFeatureSend(event);
      });
      html.find('.profession-feature-resource').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberFeatureOpen(event, 'profession');
        this._onProfessionFeatureResource(event);
      });
      html.find('[data-specialization-select]').change(async (event) => {
        await this.actor.update({ 'system.specialization': String(event.currentTarget.value ?? '') });
        this.render();
      });
      html.find('.specialization-feature-send').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberSpecializationFeatureOpen(event);
        this._onSpecializationFeatureSend(event);
      });
      html.find('.specialization-feature-resource').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberSpecializationFeatureOpen(event);
        this._onSpecializationFeatureResource(event);
      });
      html.find('.race-feature-send').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberFeatureOpen(event, 'race');
        this._onRaceFeatureSend(event);
      });
      html.find('.race-feature-use').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        this._rememberFeatureOpen(event, 'race');
        this._onRaceFeatureUse(event);
      });
      html.find('.attribute-tab').click(async (event) => {
        const tabName = event.currentTarget.dataset.tab;
        this._activeAttributeTab = tabName;
        if (this.actor) {
          await this.actor.setFlag('d100-system', 'activeAttributeTab', tabName);
        }
        const parent = event.currentTarget.closest('.attribute-panel');
        if (!parent) return;

        parent.querySelectorAll('.attribute-tab').forEach((button) => {
          button.classList.toggle('active', button === event.currentTarget);
        });
        parent.querySelectorAll('.attribute-tab-content').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.tabContent === tabName);
        });
      });

      html.find('.detail-tab').click(async (event) => {
        const tabName = event.currentTarget.dataset.tab;
        this._activeDetailTab = tabName;
        if (this.actor) {
          await this.actor.setFlag('d100-system', 'activeDetailTab', tabName);
        }
        const parent = event.currentTarget.closest('.detail-panel');
        if (!parent) return;

        parent.querySelectorAll('.detail-tab').forEach((button) => {
          button.classList.toggle('active', button === event.currentTarget);
        });
        parent.querySelectorAll('.detail-tab-content').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.tabContent === tabName);
        });
      });

      html.find('.resistance-modifier-input').change(async (event) => {
        const type = String(event.currentTarget.dataset.resistanceType || '').trim().toLowerCase();
        const currentSource = this.actor.system.resistanceMod && typeof this.actor.system.resistanceMod === 'object' && Object.keys(this.actor.system.resistanceMod).length
          ? this.actor.system.resistanceMod
          : this.actor.system.resistances;
        const current = currentSource && typeof currentSource === 'object'
          ? { ...currentSource }
          : {};

        current[type] = Number(event.currentTarget.value) || 0;

        await this.actor.update({ 'system.resistanceMod': current });
        this.render();
      });

      html.find('.apply-condition-button').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const row = event.currentTarget.closest('.condition-apply-row');
        const conditionKey = row?.querySelector('.condition-select')?.value;
        const stacks = Math.max(1, Math.floor(Number(row?.querySelector('.condition-stacks-input')?.value) || 1));
        if (!conditionKey) return;
        await applyConditionToActor(this.actor, conditionKey, stacks);
        this.render();
      });
      html.find('.condition-stack-add').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const conditionKey = event.currentTarget.dataset.conditionKey;
        if (!conditionKey) return;
        await applyConditionToActor(this.actor, conditionKey, 1);
        this.render();
      });
      html.find('.condition-stack-remove').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const conditionKey = event.currentTarget.dataset.conditionKey;
        if (!conditionKey) return;
        await removeConditionStacks(this.actor, conditionKey, 1);
        this.render();
      });
      html.find('.condition-remove').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const effectId = event.currentTarget.dataset.effectId;
        if (!effectId) return;
        await this.actor.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        this.render();
      });
      html.find('.condition-row').click((event) => {
        if (event.target.closest('button')) return;
        const effect = this.actor.effects.get(event.currentTarget.dataset.effectId);
        if (effect) effect.sheet?.render(true);
      });

      html.find('.remove-active-effect').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const effectId = event.currentTarget.dataset.effectId;
        if (!effectId) return;
        await this.actor.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        this.render();
      });
      html.find('.active-effect-row').on('contextmenu', async (event) => {
        event.preventDefault();
        const effectId = event.currentTarget.dataset.effectId;
        if (!effectId) return;
        await this.actor.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        this.render();
      });
      html.find('.active-effect-row').click((event) => {
        if (event.target.closest('input, button')) return;
        const effect = this.actor.effects.get(event.currentTarget.dataset.effectId);
        if (effect) effect.sheet?.render(true);
      });
      html.find('.effect-state-toggle').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const effect = this.actor.effects.get(event.currentTarget.dataset.effectId);
        if (!effect) return;
        await effect.update({ disabled: !effect.disabled });
        this.render();
      });
      html.find('.active-effects-display .create-active-effect').click(async (event) => {
        event.preventDefault();
        const disabled = event.currentTarget.dataset.effectDisabled === 'true';
        const [effect] = await this.actor.createEmbeddedDocuments('ActiveEffect', [{
          name: 'New Active Effect',
          disabled,
          flags: { 'd100-system': { quantity: 1 } }
        }]);
        effect?.sheet?.render(true);
        this.render();
      });
      html.find('.active-effect-quantity').change(async (event) => {
        const effect = this.actor.effects.get(event.currentTarget.dataset.effectId);
        if (!effect) return;
        await effect.update({ 'flags.d100-system.quantity': Math.max(0, Number(event.currentTarget.value) || 0) });
        this.render();
      });
      html.find('.active-effect-drop-zone').on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      }).on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      }).on('drop', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const data = getDragItemData(event);
        if (!data || data.type !== 'ActiveEffect') return;
        const effect = await ActiveEffect.fromDropData(data);
        if (!effect) return;
        await this.actor.createEmbeddedDocuments('ActiveEffect', [effect.toObject()]);
        this.render();
      });

      html.find('.add-healing-row').click(async () => {
        const entries = Array.isArray(this.actor.system.healing) ? [...this.actor.system.healing] : [];
        entries.push({ healer: '', source: '', times: 0 });
        await this.actor.update({ 'system.healing': entries });
        this.render();
      });

      html.find('.healing-row').contextmenu(async (event) => {
        event.preventDefault();
        const index = Number(event.currentTarget.dataset.healingIndex) || 0;
        const entries = Array.isArray(this.actor.system.healing) ? [...this.actor.system.healing] : [];
        entries.splice(index, 1);
        await this.actor.update({ 'system.healing': entries });
        this.render();
      });

      html.find('.healing-field').change(async (event) => {
        const row = event.currentTarget.closest('.healing-row');
        if (!row) return;

        const index = Number(row.dataset.healingIndex) || 0;
        const entries = Array.isArray(this.actor.system.healing) ? [...this.actor.system.healing] : [];
        const current = entries[index] ?? { healer: '', source: '', times: 0 };
        const field = event.currentTarget.dataset.field;

        current[field] = field === 'times' ? Math.max(0, Number(event.currentTarget.value) || 0) : event.currentTarget.value;

        entries[index] = current;
        await this.actor.update({ 'system.healing': entries });
        this.render();
      });

      html.find('.scar-pip').click(async (event) => {
        if (!this._editMode) return;
        event.preventDefault();
        event.stopPropagation();
        const index = Number(event.currentTarget.dataset.scarIndex) || 0;
        const currentValue = Number(this.actor.system.scars) || 0;
        const toughness = Number(this.actor.system.attributes?.toughness) || 1;
        const level = Number(this.actor.system.level) || 1;
        const scarBonusLevels = [5, 9, 13, 17];
        const maxValue = 1 + toughness + scarBonusLevels.filter((value) => value <= level).length;
        const nextValue = index < currentValue ? index : index + 1;
        const safeValue = Math.min(maxValue, Math.max(0, nextValue));
        const diff = safeValue - currentValue;

        if (diff !== 0) {
          await this.actor.update({ 'system.scars': safeValue });
          const actorName = this.actor.name || 'Character';
          const verb = diff > 0 ? 'gained' : 'lost';
          const count = Math.abs(diff);
          const label = `${actorName} has ${verb} ${count} Scar${count === 1 ? '' : 's'} and now has ${safeValue} out of ${maxValue}`;

          if (typeof ChatMessage !== 'undefined') {
            ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor: this.actor }),
              content: buildStatusChatCard({
                icon: 'icons/svg/blood.svg',
                title: 'Scar Update',
                bodyHtml: `<p>${label}.</p>`
              })
            });
          }
        }

        this.render();
      });

      const dropZones = html.find('[data-drop-area="creation"]');
      const raceDropZones = html.find('[data-drop-area="race"]');
      dropZones.on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      });
      dropZones.on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      });
      dropZones.on('drop', this._onCharacterCreationDrop.bind(this));

      raceDropZones.on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      });
      raceDropZones.on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      });
      raceDropZones.on('drop', this._onRaceDrop.bind(this));

      const categoryDropZones = html.find('[data-drop-area="npc-category"]');
      categoryDropZones.on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      });
      categoryDropZones.on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      });
      categoryDropZones.on('drop', this._onCategoryDrop.bind(this));
    }

    async _onDrop(event) {
      if (this.actor.type === 'npc') {
        const data = getDragItemData(event);
        const dragType = data?.type ?? data?.documentType ?? data?.document?.type ?? data?.data?.type;
        if (data && (dragType === 'Item' || dragType === 'item')) {
          let item = typeof Item.fromDropData === 'function' ? await Item.fromDropData(data) : null;
          if (!item && data.uuid) item = await fromUuid(data.uuid);
          if (item?.type === 'npcAction') {
            if (item.system?.auraAction && !this.actor.system.auraActions) {
              ui.notifications.warn('Enable Aura Actions before adding NPC Actions.');
              return;
            }
            const limit = Math.max(0, Math.floor(Number(this.actor.system.auraActionCount) || 0));
            const currentCount = this.actor.items.filter((entry) => entry.type === 'npcAction' && entry.system?.auraAction).length;
            if (item.system?.auraAction && currentCount >= limit) {
              ui.notifications.warn(`This NPC can have only ${limit} Aura Action${limit === 1 ? '' : 's'}.`);
              return;
            }
          }
        }
      }
      return super._onDrop(event);
    }

    async _onCharacterCreationDrop(event) {
      event.preventDefault();
      event.stopPropagation();

      const data = getDragItemData(event);
      if (!data) return;

      const dragType = data.type ?? data.documentType ?? data.document?.type ?? data.data?.type;
      if (dragType !== 'Item' && dragType !== 'item') return;

      let item = null;
      if (typeof Item.fromDropData === 'function') {
        item = await Item.fromDropData(data);
      }
      if (!item && data.uuid) {
        item = await fromUuid(data.uuid);
      }
      if (!item || !['profession', 'talent', 'gear', 'weapon'].includes(item.type)) return;

      if (item.type !== 'profession') return;

      const professionSystem = item.system ?? {};
      const fixedSkillGrants = Object.entries(professionSystem.skillGrants ?? {})
        .filter(([, enabled]) => !!enabled)
        .map(([key]) => ({ skill: key, points: 3 }));
      const fixedSkillGrantKeys = new Set(fixedSkillGrants.map((bonus) => bonus.skill));
      const legacyChoiceSkillKeys = Object.entries(professionSystem.skillChoices ?? {})
        .filter(([, enabled]) => !!enabled)
        .map(([key]) => key);
      const legacyChoiceCount = Math.max(0, Math.floor(Number(professionSystem.skillChoiceCount) || 0));
      const configuredChoiceGroups = Object.entries(professionSystem.skillChoiceGroups ?? {})
        .map(([id, group], index) => ({
          id,
          label: String(group?.label ?? '').trim() || `Choice ${index + 1}`,
          skills: Object.entries(group?.skills ?? {})
            .filter(([, enabled]) => !!enabled)
            .map(([key]) => key)
        }))
        .filter((group) => group.skills.length);
      const legacyChoiceGroups = !configuredChoiceGroups.length && legacyChoiceCount && legacyChoiceSkillKeys.length
        ? Array.from({ length: legacyChoiceCount }, (_, index) => ({ id: `legacy${index}`, label: `Choice ${index + 1}`, skills: legacyChoiceSkillKeys }))
        : [];
      const choiceGroups = configuredChoiceGroups.length ? configuredChoiceGroups : legacyChoiceGroups;
      const selectedBonuses = [];

      if (choiceGroups.length) {
        const validChoiceGroups = choiceGroups.map((group) => ({
          ...group,
          skills: group.skills.filter((key) => Object.prototype.hasOwnProperty.call(this.actor.system.skills ?? {}, key) && !fixedSkillGrantKeys.has(key))
        })).filter((group) => group.skills.length);
        const fieldHtml = validChoiceGroups.map((group, index) => {
          const choices = group.skills
            .map((key) => `<option value="${key}">${skillLabels[key] ?? key}</option>`)
            .join('');
          return `
          <div class="form-group">
            <label>${group.label}</label>
            <select name="choice${index}" data-profession-skill-choice>${choices}</select>
          </div>
        `;
        }).join('');

        const selected = fieldHtml ? await new Promise((resolve) => {
          new Dialog({
            title: `${item.name} skill choices`,
            content: `<div class="d100-system"><form>${fieldHtml}</form></div>`,
            buttons: {
              apply: {
                label: 'Apply',
                callback: (html) => {
                  const form = html[0].querySelector('form');
                  const formData = new foundry.applications.ux.FormDataExtended(form);
                  const selectedSkills = Object.values(formData.object);
                  if (new Set(selectedSkills).size !== selectedSkills.length) {
                    ui.notifications.warn('Choose a different skill for each Profession skill choice.');
                    return false;
                  }
                  resolve(formData.object);
                }
              }
            },
            default: 'apply',
            close: () => resolve(null),
            render: (html) => {
              const selects = [...html[0].querySelectorAll('[data-profession-skill-choice]')];
              const updateDisabledOptions = () => {
                const usedSkills = new Set();
                selects.forEach((select) => {
                  select.querySelectorAll('option').forEach((option) => {
                    option.disabled = usedSkills.has(option.value);
                  });
                  if (select.selectedOptions[0]?.disabled) {
                    const replacement = [...select.options].find((option) => !option.disabled);
                    if (replacement) select.value = replacement.value;
                  }
                  if (select.value) usedSkills.add(select.value);
                });
              };
              selects.forEach((select) => select.addEventListener('change', updateDisabledOptions));
              updateDisabledOptions();
            }
          }, { classes: ['dialog', 'd100-system'] }).render(true);
        }) : null;

        if (validChoiceGroups.length && !selected) {
          ui.notifications.warn('Choose Profession skills before applying this Profession.');
          return;
        }

        Object.values(selected ?? {}).forEach((skill) => {
          if (validChoiceGroups.some((group) => group.skills.includes(skill))) selectedBonuses.push({ skill, points: 3 });
        });
      }

      const hasNewSkillGrantConfig = Object.keys(professionSystem.skillGrants ?? {}).length
        || Object.keys(professionSystem.skillChoiceGroups ?? {}).length;
      const legacySkillBonuses = !hasNewSkillGrantConfig && Array.isArray(professionSystem.skillBonuses) ? professionSystem.skillBonuses : [];
      const finalBonuses = [...fixedSkillGrants, ...selectedBonuses, ...legacySkillBonuses];
      const updates = {};

      if (professionSystem.level !== undefined) {
        updates['system.level'] = Math.max(1, Math.min(20, Number(professionSystem.level) || this.actor.system.level));
      }

      const resourceType = resourceOptions.includes(professionSystem.resource) ? professionSystem.resource : 'adrenaline';
      const startingLevel = Math.max(1, Number(this.actor.system.level) || 1);
      const defaultResourceMax = Math.max(5, startingLevel * 5);
      updates['system.resource.type'] = resourceType;
      updates['system.resource.modifier'] = 0;
      updates['system.resource.value'] = defaultResourceMax;
      updates['system.profession'] = item.name;

      if (professionSystem.attributes) {
        for (const [key, value] of Object.entries(professionSystem.attributes)) {
          const numericValue = Number(value) || 0;
          if (Object.prototype.hasOwnProperty.call(this.actor.system.attributes ?? {}, key) && numericValue > 0) {
            updates[`system.attributes.${key}`] = numericValue;
          }
        }
      }

      if (professionSystem.skills) {
        for (const [key, value] of Object.entries(professionSystem.skills)) {
          const numericValue = Number(value) || 0;
          if (Object.prototype.hasOwnProperty.call(this.actor.system.skills ?? {}, key) && numericValue > 0) {
            updates[`system.skills.${key}`] = numericValue;
          }
        }
      }

      for (const bonus of finalBonuses) {
        const skillKey = bonus.skill;
        const points = Number(bonus.points) || 0;
        if (Object.prototype.hasOwnProperty.call(this.actor.system.skills ?? {}, skillKey)) {
          const currentValue = Number(this.actor.system.skills[skillKey]) || 0;
          updates[`system.skills.${skillKey}`] = currentValue + points;
        }
      }

      const baseHealth = Number(professionSystem.baseHealth ?? professionSystem.health?.max ?? 0) || 0;
      if (baseHealth > 0) {
        updates['system.baseHealth'] = baseHealth;
      }

      if (professionSystem.health && professionSystem.health.value !== undefined) {
        const healthValue = Number(professionSystem.health.value) || 0;
        if (healthValue > 0) {
          updates['system.health.value'] = healthValue;
        }
      }

      const professionData = {
        name: item.name,
        type: 'profession',
        img: item.img,
        system: foundry.utils.mergeObject(item.system ?? {}, {
          resource: professionSystem.resource ?? resourceType,
          baseHealth: Number(professionSystem.baseHealth) || 0,
          skillBonuses: legacySkillBonuses,
          optionalSkillBonuses: !!professionSystem.optionalSkillBonuses,
          bonusChoices: Array.isArray(professionSystem.bonusChoices) ? professionSystem.bonusChoices : [],
          skillGrants: professionSystem.skillGrants ?? {},
          skillChoices: professionSystem.skillChoices ?? {},
          skillChoiceCount: legacyChoiceCount,
          skillChoiceGroups: professionSystem.skillChoiceGroups ?? {},
          level: Number(professionSystem.level) || 1,
          attributes: professionSystem.attributes ?? {},
          skills: professionSystem.skills ?? {},
          health: professionSystem.health ?? { value: 0, max: 0 },
          origin: professionSystem.origin ?? '',
          features: professionSystem.features ?? {
            '1': '',
            '3': '',
            '5': '',
            '7': '',
            '9': ''
          },
          characterCreation: true
        })
      };

      const professionItems = [...this.actor.items.filter((actorItem) => actorItem.type === 'profession')].sort((a, b) => {
        const aTime = Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0);
        const bTime = Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0);
        return bTime - aTime;
      });

      for (const oldProfession of professionItems.slice(1)) {
        await oldProfession.delete();
      }

      const activeProfession = professionItems[0];
      if (activeProfession) {
        const updateData = foundry.utils.deepClone(professionData);
        updateData.system['==specializations'] = foundry.utils.deepClone(professionSystem.specializations ?? {});
        delete updateData.system.specializations;
        await activeProfession.update(updateData);
      } else {
        await this.actor.createEmbeddedDocuments('Item', [professionData]);
      }

      if (Object.keys(updates).length) {
        await this.actor.update(updates);
        ui.notifications.info(`${item.name} applied to ${this.actor.name}.`);
      }
    }

    async _onProfessionFeatureSend(event) {
      event.preventDefault();
      const level = Number(event.currentTarget.dataset.featureLevel) || 1;
      const profession = [...(this.actor.items ?? [])]
        .filter((item) => item.type === 'profession')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .shift();
      const featureMap = profession?.system?.features ?? {};
      const entry = featureMap[String(level)] ?? featureMap[level] ?? {};
      const normalized = typeof entry === 'string'
        ? { title: '', text: entry }
        : { title: entry?.title ?? '', text: entry?.text ?? '', ...entry };
      const title = normalized.title?.trim();
      const text = normalized.text?.trim();
      if (!text) return;

      const featureTitle = title ? `${title}` : `Level ${level} Feature`;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: buildDescriptionChatCard({
          actor: this.actor,
          title: featureTitle,
          subtitle: profession?.name ?? 'Profession',
          bodyHtml: `${renderChatText(text, this.actor)}${configuredAreaButton(normalized)}${itemEffectsChatContent(profession, this.actor)}`
        })
      });
    }

    _getSpecializationFeature(featureId) {
      const profession = [...(this.actor.items ?? [])]
        .filter((item) => item.type === 'profession')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .shift();
      const specialization = getSpecializationList(profession?.system?.specializations)
        .find((entry) => entry.id === String(this.actor.system.specialization ?? ''));
      const feature = specialization?.features.find((entry) => entry.id === featureId) ?? null;
      return { profession, specialization, feature };
    }

    async _onSpecializationFeatureSend(event) {
      event.preventDefault();
      const { profession, specialization, feature } = this._getSpecializationFeature(event.currentTarget.dataset.specFeatureId);
      if (!feature?.text) return;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: buildDescriptionChatCard({
          actor: this.actor,
          title: feature.title || `Level ${feature.level} Specialization Feature`,
          subtitle: `${profession?.name ?? 'Profession'} · ${specialization?.name || 'Specialization'}`,
          bodyHtml: `${renderChatText(feature.text, this.actor)}${configuredAreaButton(feature)}${itemEffectsChatContent(profession, this.actor)}`
        })
      });
    }

    async _onSpecializationFeatureResource(event) {
      event.preventDefault();
      event.stopPropagation();
      const direction = event.currentTarget.dataset.direction === 'loss' ? 'loss' : 'gain';
      const { feature } = this._getSpecializationFeature(event.currentTarget.dataset.specFeatureId);
      const amount = Number(direction === 'loss' ? feature?.resourceLoss : feature?.resourceGain) || 0;
      if (amount <= 0) return;
      const resource = this.actor.system.resource ?? {};
      const maxResource = Math.max(0, (Number(this.actor.system.level) || 1) * 5 + (Number(resource.modifier) || 0));
      const currentValue = Number(resource.value) || 0;
      const nextValue = direction === 'loss'
        ? Math.max(0, currentValue - amount)
        : Math.min(maxResource, currentValue + amount);
      await this.actor.update({ 'system.resource.value': nextValue });
      this.render();
    }

    async _onProfessionFeatureResource(event) {
      event.preventDefault();
      event.stopPropagation();

      const level = Number(event.currentTarget.dataset.featureLevel) || 1;
      const direction = event.currentTarget.dataset.direction === 'loss' ? 'loss' : 'gain';
      const profession = [...(this.actor.items ?? [])]
        .filter((item) => item.type === 'profession')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .shift();
      const feature = profession?.system?.features?.[String(level)] ?? profession?.system?.features?.[level] ?? {};
      const amount = Number(direction === 'loss' ? (feature.resourceLoss ?? feature.loss ?? 0) : (feature.resourceGain ?? feature.gain ?? 0)) || 0;
      if (amount <= 0) return;

      const resource = this.actor.system.resource ?? {};
      const maxResource = Math.max(0, (Number(this.actor.system.level) || 1) * 5 + (Number(resource.modifier) || 0) + (Number(resource.effectBonus) || 0));
      const currentValue = Number(resource.value) || 0;
      const nextValue = direction === 'loss'
        ? Math.max(0, currentValue - amount)
        : Math.min(maxResource, currentValue + amount);

      await this.actor.update({ 'system.resource.value': nextValue });
      this.render();
    }

    async _onRaceDrop(event) {
      event.preventDefault();
      event.stopPropagation();

      const data = getDragItemData(event);
      if (!data) return;

      const dragType = data.type ?? data.documentType ?? data.document?.type ?? data.data?.type;
      if (dragType !== 'Item' && dragType !== 'item') return;

      let item = null;
      if (typeof Item.fromDropData === 'function') {
        item = await Item.fromDropData(data);
      }
      if (!item && data.uuid) {
        item = await fromUuid(data.uuid);
      }
      if (!item || item.type !== 'race') return;

      const raceSystem = item.system ?? {};
      const movement = Number(raceSystem.movement) || 0;
      const languageUpdates = await getRaceLanguageUpdates(this.actor, raceSystem);
      if (!languageUpdates) return;
      const updates = {
        'system.race': item.name,
        'system.movement': movement,
        ...languageUpdates
      };

      const raceData = {
        name: item.name,
        type: 'race',
        img: item.img,
        system: foundry.utils.mergeObject(item.system ?? {}, {
          movement,
          features: raceSystem.features ?? {
            '1': { title: '', text: '' },
            '5': { title: '', text: '' },
            '10': { title: '', text: '' },
            '15': { title: '', text: '' }
          }
        })
      };

      const raceItems = [...this.actor.items.filter((actorItem) => actorItem.type === 'race')].sort((a, b) => {
        const aTime = Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0);
        const bTime = Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0);
        return bTime - aTime;
      });

      for (const oldRace of raceItems.slice(1)) {
        await oldRace.delete();
      }

      const activeRace = raceItems[0];
      let actorRace = activeRace;
      if (activeRace) {
        await activeRace.update(raceData);
      } else {
        [actorRace] = await this.actor.createEmbeddedDocuments('Item', [raceData]);
      }

      if (actorRace && actorRace.uuid !== item.uuid) {
        await replaceItemEffectsFromSource(actorRace, item);
        await this.actor.update({ 'flags.d100-system.suppressedAutoEffects': [] });
        await syncAutomaticItemEffects(actorRace);
      }

      await this.actor.update(updates);
      ui.notifications.info(`${item.name} applied to ${this.actor.name}.`);
    }

    async _onCategoryDrop(event) {
      event.preventDefault();
      event.stopPropagation();

      const data = getDragItemData(event);
      if (!data) return;

      const dragType = data.type ?? data.documentType ?? data.document?.type ?? data.data?.type;
      if (dragType !== 'Item' && dragType !== 'item') return;

      let item = null;
      if (typeof Item.fromDropData === 'function') {
        item = await Item.fromDropData(data);
      }
      if (!item && data.uuid) {
        item = await fromUuid(data.uuid);
      }
      if (!item || item.type !== 'category') return;

      const categoryData = {
        name: item.name,
        type: 'category',
        img: item.img,
        system: foundry.utils.deepClone(item.system ?? {})
      };

      const categoryItems = [...this.actor.items.filter((actorItem) => actorItem.type === 'category')].sort((a, b) => {
        const aTime = Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0);
        const bTime = Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0);
        return bTime - aTime;
      });

      for (const oldCategory of categoryItems.slice(1)) {
        await oldCategory.delete();
      }

      const activeCategory = categoryItems[0];
      let actorCategory = activeCategory;
      if (activeCategory) {
        await activeCategory.update(categoryData);
      } else {
        [actorCategory] = await this.actor.createEmbeddedDocuments('Item', [categoryData]);
      }

      if (actorCategory && actorCategory.uuid !== item.uuid) {
        await replaceItemEffectsFromSource(actorCategory, item);
        await syncAutomaticItemEffects(actorCategory);
      }

      await this.actor.update({ 'system.category': item.name, 'system.categoryTraitChoices': {} });
      ui.notifications.info(`${item.name} applied to ${this.actor.name}.`);

      const currentLevel = Math.max(1, Math.floor(Number(this.actor.system.level) || 1));
      await this._reconcileCategoryTraitChoices(actorCategory, 0, currentLevel);
    }

    async _reconcileCategoryTraitChoices(category, oldLevel, newLevel) {
      if (!category || this.actor.type !== 'npc') return;

      const choices = foundry.utils.deepClone(this.actor.system.categoryTraitChoices ?? {});
      const removalUpdates = {};
      for (const bucket of categoryTraitBucketDefs) {
        if (bucket.level > newLevel && choices[bucket.key]) {
          removalUpdates[`system.categoryTraitChoices.-=${bucket.key}`] = null;
          delete choices[bucket.key];
        }
      }
      if (Object.keys(removalUpdates).length) {
        await this.actor.update(removalUpdates);
      }

      const newlyUnlocked = categoryTraitBucketDefs.filter((bucket) => {
        if (bucket.level > newLevel || choices[bucket.key]) return false;
        const options = category.system?.[bucket.field];
        return Array.isArray(options) && options.length > 0;
      });

      if (newlyUnlocked.length) {
        await this._promptCategoryTraitChoices(category, newlyUnlocked);
      }
    }

    async _promptCategoryTraitChoices(category, buckets) {
      const fieldsHtml = buckets.map((bucket) => {
        const options = (category.system?.[bucket.field] ?? [])
          .map((entry) => `<option value="${entry.uuid}">${entry.name}</option>`)
          .join('');
        return `
          <div class="form-group">
            <label>${bucket.label}</label>
            <select name="${bucket.key}">${options}</select>
          </div>
        `;
      }).join('');

      const chosen = await new Promise((resolve) => {
        new Dialog({
          title: `Choose Category Traits: ${category.name}`,
          content: `<div class="d100-system"><form>${fieldsHtml}</form></div>`,
          buttons: {
            confirm: {
              label: 'Confirm',
              callback: (dialogHtml) => {
                const root = dialogHtml?.[0] ?? dialogHtml;
                const form = root?.querySelector ? root.querySelector('form') : root;
                const formData = new foundry.applications.ux.FormDataExtended(form);
                resolve(formData.object);
              }
            }
          },
          default: 'confirm',
          close: () => resolve(null)
        }, { classes: ['dialog', 'd100-system'] }).render(true);
      });

      if (!chosen) return;

      const updates = {};
      for (const bucket of buckets) {
        const selectedUuid = chosen[bucket.key];
        const entry = (category.system?.[bucket.field] ?? []).find((option) => option.uuid === selectedUuid);
        if (entry) {
          updates[`system.categoryTraitChoices.${bucket.key}`] = {
            uuid: entry.uuid,
            name: entry.name,
            description: entry.description ?? '',
            // Copied in alongside name/description as this NPC's own independent
            // starting point — editable from here on without touching the Category's
            // own pool entry or the original Trait item (see categoryTraitBuckets in
            // getData() and the matching edit fields on the sheet).
            areaOfEffect: !!entry.areaOfEffect,
            areaShape: entry.areaShape ?? 'rect',
            areaSize: Number(entry.areaSize) || 1,
            areaColor: entry.areaColor ?? '#6366f1',
            areaRayLength: Number(entry.areaRayLength) || 1,
            areaRayWidth: Number(entry.areaRayWidth) || 1
          };
        }
      }
      if (Object.keys(updates).length) {
        await this.actor.update(updates);
        this.render();
      }
    }

    async _onRaceFeatureSend(event) {
      event.preventDefault();
      const level = Number(event.currentTarget.dataset.featureLevel) || 1;
      const race = [...(this.actor.items ?? [])]
        .filter((item) => item.type === 'race')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .shift();
      const featureMap = race?.system?.features ?? {};
      const entry = featureMap[String(level)] ?? featureMap[level] ?? {};
      const normalized = typeof entry === 'string'
        ? { title: '', text: entry }
        : { title: entry?.title ?? '', text: entry?.text ?? '', ...entry };
      const title = normalized.title?.trim();
      const text = normalized.text?.trim();
      if (!text) return;

      const featureTitle = title ? `${title}` : `Level ${level} Feature`;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: buildDescriptionChatCard({
          actor: this.actor,
          title: featureTitle,
          subtitle: race?.name ?? 'Race',
          bodyHtml: `${renderChatText(text, this.actor)}${configuredAreaButton(normalized)}`
        })
      });
    }

    async _onRaceFeatureUse(event) {
      event.preventDefault();
      event.stopPropagation();
      const level = Number(event.currentTarget.dataset.featureLevel) || 1;
      const action = event.currentTarget.dataset.action === 'undo' ? 'undo' : 'use';
      const currentValue = Number(this.actor.system.raceFeatureUsage?.[String(level)] ?? this.actor.system.raceFeatureUsage?.[level] ?? 0) || 0;
      const race = [...(this.actor.items ?? [])]
        .filter((item) => item.type === 'race')
        .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
        .shift();
      const itemUses = Number(race?.system?.features?.[String(level)]?.uses ?? race?.system?.features?.[level]?.uses ?? 0) || 0;
      if (itemUses <= 0) return;

      const nextValue = action === 'use'
        ? Math.min(itemUses, currentValue + 1)
        : Math.max(0, currentValue - 1);

      await this.actor.update({ [`system.raceFeatureUsage.${level}`]: nextValue });
      this.render();
    }

    async _onRest(event) {
      event.preventDefault();
      event.stopPropagation();
      const restType = event.currentTarget.dataset.restType === 'long' ? 'long' : 'short';
      await performActorRest(this.actor, restType);
      this.render();
    }

    async _onSaveRoll(event) {
      event.preventDefault();
      try {
        const button = event.currentTarget;
        const attributeKey = button.dataset.attribute;
        const attributeLabel = attributeLabels[attributeKey] ?? attributeKey;
        const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 1;

        const autoFailConditions = getActorActiveConditions(this.actor).filter((entry) => entry.def.autoFailSaves?.includes(attributeKey));
        if (autoFailConditions.length) {
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: buildDescriptionChatCard({
              actor: this.actor,
              title: `${attributeLabel} Save`,
              subtitle: 'Automatic Failure',
              bodyHtml: `<p>Automatically fails (${autoFailConditions.map((entry) => entry.def.label).join(', ')}).</p>`
            })
          });
          return;
        }

        const chosen = await promptSongsSwords(this.actor, `Save: ${attributeLabel}`);
        if (!chosen) return;

        const songs = chosen.songs;
        const swords = chosen.swords;
        const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + songs - swords));
        const roll = await new Roll('1d100').evaluate();
        const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildCheckChatCard({
            actor: this.actor,
            title: `${attributeLabel} Save`,
            breakdown: `TN ${targetNumber} (${attributeValue}×10 + ${songs} Songs - ${swords} Swords)`,
            roll,
            degreeInfo
          }),
          rolls: [roll]
        });
      } catch (error) {
        console.error('Songs & Swords | Save roll failed', error);
        ui.notifications.error('Something went wrong rolling that save. See console (F12) for details.');
      }
    }

    async _onAttributeCheckRoll(event) {
      event.preventDefault();
      try {
        const button = event.currentTarget;
        const attributeKey = button.dataset.attribute;
        const attributeLabel = attributeLabels[attributeKey] ?? attributeKey;
        const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 0;

        const chosen = await promptSongsSwords(this.actor, `Attribute Check: ${attributeLabel}`);
        if (!chosen) return;

        const songs = chosen.songs;
        const swords = chosen.swords;
        const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + attributeValue + songs - swords));
        const roll = await new Roll('1d100').evaluate();
        const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: buildCheckChatCard({
            actor: this.actor,
            title: `${attributeLabel} Check`,
            breakdown: `TN ${targetNumber} (${attributeValue}×10 + ${attributeValue} + ${songs} Songs - ${swords} Swords)`,
            roll,
            degreeInfo
          }),
          rolls: [roll]
        });
      } catch (error) {
        console.error('Songs & Swords | Attribute check roll failed', error);
        ui.notifications.error('Something went wrong rolling that check. See console (F12) for details.');
      }
    }

    async _onSkillRoll(event) {
      event.preventDefault();
      const button = event.currentTarget;
      const skillKey = button.dataset.skill;
      const skillLabel = skillLabels[skillKey] ?? skillKey;
      const magicSkillKeys = ['cosmic_magic', 'druidic_magic', 'elemental_magic', 'light_magic', 'shadow_magic'];
      const allowedAttributes = magicSkillKeys.includes(skillKey)
        ? ['observation', 'majesty']
        : ['strength', 'toughness', 'observation', 'reflex', 'majesty'];

      const attributeOptions = allowedAttributes
        .map((value) => `<option value="${value}">${attributeLabels[value] ?? value}</option>`)
        .join('');

      // Songs/Swords a Condition grants are a guaranteed, automatic contribution to the
      // roll (see promptSongsSwords), not just a pre-filled suggestion sitting in the
      // same input the player could unknowingly overwrite — so these fields default to 0
      // (an additional, voluntary amount on top) rather than the Condition's own value.
      const conditionBonus = calculateConditionOwnRollBonus(this.actor);

      const chosen = await new Promise((resolve) => {
        new Dialog({
          title: `Skill Check: ${skillLabel}`,
          content: `
            <div class="d100-system">
              <form>
                <div class="form-group">
                  <label>Attribute</label>
                  <select name="attribute">${attributeOptions}</select>
                </div>
                <div class="form-group">
                  <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                  <input type="number" name="songs" value="0" min="0" />
                </div>
                <div class="form-group">
                  <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                  <input type="number" name="swords" value="0" min="0" />
                </div>
              </form>
            </div>
          `,
          buttons: {
            roll: {
              label: 'Roll d100',
              callback: (html) => {
                const form = html[0].querySelector('form');
                const formData = new foundry.applications.ux.FormDataExtended(form);
                resolve(formData.object);
              }
            }
          },
          default: 'roll',
          close: () => resolve(null)
        }, { classes: ['dialog', 'd100-system'] }).render(true);
      });

      if (!chosen) return;

      const attributeKey = chosen.attribute ?? 'strength';
      const songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
      const swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);
      const attributeValue = Number(this.actor.system.attributes[attributeKey]) || 0;
      const skillValue = Number(this.actor.system.skills[skillKey]) || 0;
      const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + skillValue + songs - swords));
      const roll = await new Roll('1d100').evaluate();
      const degreeInfo = getDegreeInfo(roll.total, targetNumber, this.actor);

      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: buildCheckChatCard({
          actor: this.actor,
          title: `${skillLabel} Check`,
          subtitle: attributeLabels[attributeKey] ?? attributeKey,
          breakdown: `TN ${targetNumber} (${attributeValue}×10 + ${skillValue} + ${songs} Songs - ${swords} Swords)`,
          roll,
          degreeInfo,
          extraBodyHtml: skillTalentsChatContent(this.actor, skillKey)
        }),
        rolls: [roll]
      });
    }
  }

  class D100ItemSheet extends ItemSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        classes: ['d100-system', 'sheet', 'item'],
        template: 'systems/d100-system/templates/item/item-sheet.hbs',
        width: 460,
        height: 480,
        tabs: [{ navSelector: '.sheet-tabs', contentSelector: '.sheet-body', initial: 'description' }]
      });
    }

    getData() {
      const context = super.getData();
      const system = context.item.system ? foundry.utils.deepClone(context.item.system) : {};
      if (system && typeof system.tier !== 'undefined') {
        system.tier = String(system.tier);
      }
      if (context.item.type === 'gear' && system.category === 'consumable' && !['damage', 'healing'].includes(system.consumableEffect)) {
        system.consumableEffect = 'damage';
      }
      if (context.item.type === 'gear' && system.category === 'magic_item' && !['none', 'damage', 'healing'].includes(system.magicItemEffect)) {
        system.magicItemEffect = 'none';
      }
      context.system = system;
      this._editMode = this._editMode ?? !['gear', 'weapon', 'armor', 'profession', 'race', 'talent', 'spell', 'trait', 'npcAction', 'category', 'weaponTechnique'].includes(context.item.type);
      context.isEditMode = !!this._editMode;
      if (context.item.type === 'category') {
        context.categoryTraitBuckets = categoryTraitBucketDefs.map((bucket) => ({
          key: bucket.key,
          label: bucket.label,
          entries: Array.isArray(system[bucket.field]) ? system[bucket.field] : []
        }));
      }
      context.resistanceOptions = resistanceTypeOptions;
      context.actionTypeOptions = actionTypeOptions;
      context.armorResistanceEffects = Object.entries(system.resistances ?? {})
        .filter(([, value]) => (Number(value) || 0) !== 0)
        .map(([type, value]) => ({ label: getResistanceTypeLabel(type), value: Number(value) || 0 }));
      context.languageOptions = languageOptions;
      context.itemEffects = [...(context.item.effects ?? [])].map((effect) => ({
        id: effect.id,
        name: effect.name || 'Active Effect',
        img: effect.img,
        disabled: !!effect.disabled,
        typeLabel: getEffectTypeLabel(effect),
        quantity: Math.max(0, Number(effect.flags?.['d100-system']?.quantity) || 1)
      }));
      context.skillOptions = skillGroups.flatMap((group) =>
        group.keys.map((key) => ({
          key,
          label: skillLabels[key] ?? key
        }))
      );
      context.professionSkillChoiceGroups = Object.entries(system.skillChoiceGroups ?? {})
        .map(([id, group], index) => ({
          id,
          label: String(group?.label ?? '').trim() || `Choice ${index + 1}`,
          skillOptions: context.skillOptions
            .filter((skill) => !system.skillGrants?.[skill.key])
            .map((skill) => ({
              ...skill,
              checked: !!group?.skills?.[skill.key]
            }))
        }));
      context.raceLanguageChoiceGroups = Object.entries(system.languageChoiceGroups ?? {})
        .map(([id, group], index) => {
          const mode = group?.mode === 'specific' ? 'specific' : 'any';
          const selectedLabels = languageOptions.filter((language) => !!group?.languages?.[language.key]).map((language) => language.label);
          return {
            id,
            label: String(group?.label ?? '').trim() || `Language Choice ${index + 1}`,
            mode,
            isAny: mode === 'any',
            isSpecific: mode === 'specific',
            summary: mode === 'any' ? 'Any unknown language' : selectedLabels.join(' or '),
            languageOptions: languageOptions.map((language) => ({
              ...language,
              checked: !!group?.languages?.[language.key]
            }))
          };
        });
      context.raceLanguageChoiceLabels = context.raceLanguageChoiceGroups
        .map((group) => `${group.summary || 'No languages selected'} +1`);
      context.professionFixedSkillGrantLabels = context.skillOptions
        .filter((skill) => !!system.skillGrants?.[skill.key])
        .map((skill) => `${skill.label} +3`);
      context.professionSkillChoiceLabels = context.professionSkillChoiceGroups
        .map((group) => group.skillOptions.filter((skill) => skill.checked).map((skill) => skill.label))
        .filter((labels) => labels.length)
        .map((labels) => `${labels.join(' or ')} +3`);
      context.hasProfessionSkillSummary = !!(context.professionFixedSkillGrantLabels.length || context.professionSkillChoiceLabels.length);
      const specList = context.item.type === 'profession' ? getSpecializationList(system.specializations) : [];
      const activeSpecId = specList.some((entry) => entry.id === this._activeSpecId) ? this._activeSpecId : (specList[0]?.id ?? '');
      context.specializationEditors = context.item.type === 'profession'
        ? specList.map((entry) => ({
          ...entry,
          active: entry.id === activeSpecId,
          features: entry.features.map((feature) => ({
            ...feature,
            isCone: feature.areaShape === 'cone',
            isRect: feature.areaShape === 'rect',
            isRay: feature.areaShape === 'ray',
            isRadius: feature.areaShape === 'radius',
            actionTypeLabel: getActionTypeLabel(feature.actionType),
            hasArea: !!feature.areaOfEffect,
            areaLabel: feature.areaOfEffect ? `Area: ${getAreaShapeLabel(feature.areaShape)}, Size: ${Number(feature.areaSize) || 1}` : ''
          }))
        }))
        : [];
      context.specializationUnlockLevel = SPECIALIZATION_UNLOCK_LEVEL;
      context.professionFeatureSummaries = ['1', '3', '5', '7', '9']
        .map((level) => {
          const feature = system.features?.[level] ?? {};
          const title = String(feature.title ?? '').trim();
          const text = String(feature.text ?? '').trim();
          const resourceGain = Number(feature.resourceGain) || 0;
          const resourceLoss = Number(feature.resourceLoss) || 0;
          const hasArea = !!feature.areaOfEffect;
          return {
            level,
            title: title || `Level ${level}`,
            text,
            actionTypeLabel: getActionTypeLabel(feature.actionType),
            resourceGain,
            resourceLoss,
            hasArea,
            areaLabel: hasArea ? `Area: ${getAreaShapeLabel(feature.areaShape)}, Size: ${Number(feature.areaSize) || 1}` : '',
            hasContent: !!(title || text || resourceGain || resourceLoss || hasArea)
          };
        })
        .filter((feature) => feature.hasContent);
      context.raceFeatureSummaries = ['1', '5', '10', '15']
        .map((level) => {
          const feature = system.features?.[level] ?? {};
          const title = String(feature.title ?? '').trim();
          const text = String(feature.text ?? '').trim();
          const uses = Number(feature.uses) || 0;
          const hasArea = !!feature.areaOfEffect;
          return {
            level,
            title: title || `Level ${level}`,
            text,
            actionTypeLabel: getActionTypeLabel(feature.actionType),
            uses,
            hasUses: uses > 0,
            hasArea,
            areaLabel: hasArea ? `Area: ${getAreaShapeLabel(feature.areaShape)}, Size: ${Number(feature.areaSize) || 1}` : '',
            hasContent: !!(title || text || uses || hasArea)
          };
        })
        .filter((feature) => feature.hasContent);
      const formatLabel = (value) => String(value ?? '').replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
      const addSummaryField = (fields, label, value, fallback = 'None') => {
        const text = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value ?? '').trim();
        fields.push({ label, value: text || fallback });
      };
      const itemSummaryFields = [];
      if (context.item.type === 'talent') {
        addSummaryField(itemSummaryFields, 'Skill', skillLabels[system.skill] ?? 'None');
        addSummaryField(itemSummaryFields, 'Tier', system.tier ?? 1);
        addSummaryField(itemSummaryFields, 'Action', getActionTypeLabel(system.actionType));
        if ((Number(system.usesPerDay) || 0) > 0) addSummaryField(itemSummaryFields, 'Uses / Day', system.usesPerDay);
      } else if (context.item.type === 'race') {
        const fixedLanguages = languageOptions.filter((language) => !!system.languages?.[language.key]).map((language) => language.label);
        addSummaryField(itemSummaryFields, 'Movement', system.movement ?? 0);
        addSummaryField(itemSummaryFields, 'Languages', fixedLanguages.join(', '));
        if (context.raceLanguageChoiceLabels.length) addSummaryField(itemSummaryFields, 'Player Language Choices', context.raceLanguageChoiceLabels.join('; '));
        else if ((Number(system.languageChoices) || 0) > 0) addSummaryField(itemSummaryFields, 'Player Language Choices', `${system.languageChoices} from any unknown language`);
      } else if (context.item.type === 'weapon') {
        addSummaryField(itemSummaryFields, 'Skill', skillLabels[system.skill] ?? 'Weapon');
        addSummaryField(itemSummaryFields, 'Tier', system.tier ?? 0);
        addSummaryField(itemSummaryFields, 'Damage', `${system.damageDice || '1d6'} ${formatLabel(system.damageType || 'slashing')}`);
        addSummaryField(itemSummaryFields, 'Range', system.range ?? 0);
        addSummaryField(itemSummaryFields, 'Break Points', system.breakPoints ?? 0);
      } else if (context.item.type === 'armor') {
        addSummaryField(itemSummaryFields, 'Type', formatLabel(system.armorType || 'armor'));
        addSummaryField(itemSummaryFields, 'Tier', system.tier ?? 0);
        addSummaryField(itemSummaryFields, 'Defense', system.defense ?? 0);
        addSummaryField(itemSummaryFields, 'Break Points', system.breakPoints ?? 0);
      } else if (context.item.type === 'spell') {
        addSummaryField(itemSummaryFields, 'Tier', system.tier ?? 0);
        addSummaryField(itemSummaryFields, 'Magic Skill', skillLabels[system.magicSkill] ?? 'None');
        addSummaryField(itemSummaryFields, 'Action', getActionTypeLabel(system.actionType));
        addSummaryField(itemSummaryFields, 'Cost', system.resourceCost ?? 0);
        addSummaryField(itemSummaryFields, 'Empowerment Cost', system.empowermentCost ?? 0);
        addSummaryField(itemSummaryFields, 'Dice', `${system.damageHealing || 'None'} ${system.damageType === 'healing' ? 'Healing' : formatLabel(system.damageType || 'healing')}`.trim());
        addSummaryField(itemSummaryFields, 'Range', system.range ?? 0);
        if (system.damageType === 'healing') addSummaryField(itemSummaryFields, 'Healing Tracker', !!system.trackHealing);
        addSummaryField(itemSummaryFields, 'Concentration', !!system.concentration);
      } else if (context.item.type === 'gear') {
        addSummaryField(itemSummaryFields, 'Category', formatLabel(system.category || 'misc'));
        addSummaryField(itemSummaryFields, 'Tier', system.tier ?? 0);
        addSummaryField(itemSummaryFields, 'Action', getActionTypeLabel(system.actionType));
        addSummaryField(itemSummaryFields, 'Quantity', system.quantity ?? 0);
        addSummaryField(itemSummaryFields, 'Cost', `${Number(system.gold) || 0}g ${Number(system.silver) || 0}s ${Number(system.copper) || 0}c`);
        if (system.category === 'consumable') addSummaryField(itemSummaryFields, 'Effect', `${formatLabel(system.consumableEffect || 'damage')} ${system.consumableDice || ''}`.trim());
        if (system.category === 'magic_item') addSummaryField(itemSummaryFields, 'Effect', formatLabel(system.magicItemEffect || 'none'));
      } else if (context.item.type === 'trait') {
        addSummaryField(itemSummaryFields, 'Trait Point Cost', system.traitPointCost ?? 0);
      } else if (context.item.type === 'npcAction') {
        addSummaryField(itemSummaryFields, 'Hazard Action', !!system.isHazardAction);
        if (system.isHazardAction) {
          addSummaryField(itemSummaryFields, 'Trigger', system.trigger || 'None');
        } else {
          addSummaryField(itemSummaryFields, 'Action', getActionTypeLabel(system.actionType));
        }
        addSummaryField(itemSummaryFields, 'Aura Action', !!system.auraAction);
        addSummaryField(itemSummaryFields, 'Range', system.range ?? 0);
        addSummaryField(itemSummaryFields, 'Requires Check', !!system.requiresCheck);
        if ((Number(system.recharge) || 0) > 0) addSummaryField(itemSummaryFields, 'Recharge', system.recharge);
        addSummaryField(itemSummaryFields, 'Dice', `${system.dice || 'None'} ${system.effectType === 'healing' ? 'Healing' : formatLabel(system.effectType || 'healing')}`.trim());
      } else if (context.item.type === 'weaponTechnique') {
        addSummaryField(itemSummaryFields, 'Weapon Skill', skillLabels[system.skill] ?? system.skill);
        addSummaryField(itemSummaryFields, 'Resource Cost to Begin', system.resourceCostToBegin ?? 0);
      }
      if (system.areaOfEffect && context.item.type !== 'armor') addSummaryField(itemSummaryFields, 'Area', `${getAreaShapeLabel(system.areaShape)} ${Number(system.areaSize) || 1}`);
      context.itemSummaryFields = itemSummaryFields;
      context.hasItemSummary = !!itemSummaryFields.length;
      return context;
    }

    _rememberOpenChoiceGroups(html) {
      this._openChoiceGroups = html.find('details[data-choice-group-id]').toArray()
        .filter((element) => element.open)
        .map((element) => `${element.dataset.choiceType}:${element.dataset.choiceGroupId}`)
        .filter(Boolean);
    }

    _restoreOpenChoiceGroups(html) {
      const openGroups = this._openChoiceGroups ?? [];
      html.find('details[data-choice-group-id]').each((_, element) => {
        element.open = openGroups.includes(`${element.dataset.choiceType}:${element.dataset.choiceGroupId}`);
      });
    }

    activateListeners(html) {
      super.activateListeners(html);
      this._restoreOpenChoiceGroups(html);
      html.find('details[data-choice-group-id]').on('toggle', () => this._rememberOpenChoiceGroups(html));
      html.find('details[data-choice-group-id] input, details[data-choice-group-id] select').on('change input', () => this._rememberOpenChoiceGroups(html));
      html.find('[data-edit-toggle]').change((event) => {
        this._editMode = event.currentTarget.checked;
        this.render();
      });
      html.find('[name="system.consumableEffect"]').change(async (event) => {
        await this.item.update({ 'system.consumableEffect': event.currentTarget.value });
        this.render();
      });
      html.find('[name="system.magicItemEffect"]').change(async (event) => {
        await this.item.update({ 'system.magicItemEffect': event.currentTarget.value });
        this.render();
      });
      html.find('input[name$=".areaOfEffect"]').change(async (event) => {
        await this.item.update({ [event.currentTarget.name]: event.currentTarget.checked });
        this.render();
      });
      html.find('select[name$=".areaShape"]').change(async (event) => {
        await this.item.update({ [event.currentTarget.name]: event.currentTarget.value });
        this.render();
      });
      html.find('[data-spec-tab]').click((event) => {
        event.preventDefault();
        const id = event.currentTarget.dataset.specTab;
        this._activeSpecId = id;
        html.find('[data-spec-tab]').removeClass('active').filter((_, el) => el.dataset.specTab === id).addClass('active');
        html.find('[data-spec-panel]').removeClass('active').filter((_, el) => el.dataset.specPanel === id).addClass('active');
      });
      html.find('[data-add-specialization]').click(async (event) => {
        event.preventDefault();
        const id = foundry.utils.randomID(8);
        this._activeSpecId = id;
        await this.item.update({ [`system.specializations.${id}`]: { name: 'New Specialization', sort: Date.now(), features: {} } });
        this.render();
      });
      html.find('[data-remove-specialization]').click(async (event) => {
        event.preventDefault();
        const id = event.currentTarget.dataset.specId;
        if (!id) return;
        this._activeSpecId = null;
        await this.item.update({ [`system.specializations.-=${id}`]: null });
        this.render();
      });
      html.find('[data-add-specialization-feature]').click(async (event) => {
        event.preventDefault();
        const specId = event.currentTarget.dataset.specId;
        if (!specId) return;
        const existing = Object.values(this.item.system?.specializations?.[specId]?.features ?? {});
        const nextLevel = Math.min(20, Math.max(SPECIALIZATION_UNLOCK_LEVEL, ...existing.map((feature) => (Number(feature?.level) || 0) + 2)));
        const featureId = foundry.utils.randomID(8);
        await this.item.update({ [`system.specializations.${specId}.features.${featureId}`]: {
          level: existing.length ? nextLevel : SPECIALIZATION_UNLOCK_LEVEL,
          title: '', text: '', actionType: 'major', resourceGain: 0, resourceLoss: 0,
          areaOfEffect: false, areaColor: '#6366f1', areaSize: 1, areaShape: 'rect', areaRayLength: 1, areaRayWidth: 1
        } });
        this.render();
      });
      html.find('[data-remove-specialization-feature]').click(async (event) => {
        event.preventDefault();
        const { specId, featureId } = event.currentTarget.dataset;
        if (!specId || !featureId) return;
        await this.item.update({ [`system.specializations.${specId}.features.-=${featureId}`]: null });
        this.render();
      });
      html.find('[data-add-profession-skill-choice]').click(async (event) => {
        event.preventDefault();
        const groups = foundry.utils.deepClone(this.item.system?.skillChoiceGroups ?? {});
        const id = foundry.utils.randomID();
        groups[id] = { label: `Choice ${Object.keys(groups).length + 1}`, skills: {} };
        await this.item.update({ 'system.skillChoiceGroups': groups });
        this.render();
      });
      html.find('[data-remove-profession-skill-choice]').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const groupId = event.currentTarget.dataset.choiceGroupId;
        if (!groupId) return;
        this._openChoiceGroups = (this._openChoiceGroups ?? []).filter((key) => key !== `profession-skill:${groupId}`);
        await this.item.update({ [`system.skillChoiceGroups.-=${groupId}`]: null });
        this.render();
      });
      html.find('[data-add-race-language-choice]').click(async (event) => {
        event.preventDefault();
        const groups = foundry.utils.deepClone(this.item.system?.languageChoiceGroups ?? {});
        const id = foundry.utils.randomID();
        groups[id] = { label: `Language Choice ${Object.keys(groups).length + 1}`, mode: 'any', languages: {} };
        await this.item.update({ 'system.languageChoiceGroups': groups });
        this.render();
      });
      html.find('[data-remove-race-language-choice]').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const groupId = event.currentTarget.dataset.choiceGroupId;
        if (!groupId) return;
        this._openChoiceGroups = (this._openChoiceGroups ?? []).filter((key) => key !== `race-language:${groupId}`);
        await this.item.update({ [`system.languageChoiceGroups.-=${groupId}`]: null });
        this.render();
      });
      html.find('.item-effects-panel .remove-active-effect').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const effectId = event.currentTarget.dataset.effectId;
        if (!effectId) return;
        await this.item.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        this.render();
      });
      html.find('.item-effects-panel .create-active-effect').click(async (event) => {
        event.preventDefault();
        const [effect] = await this.item.createEmbeddedDocuments('ActiveEffect', [{
          name: 'New Active Effect',
          flags: { 'd100-system': { quantity: 1 } }
        }]);
        effect?.sheet?.render(true);
        this.render();
      });
      html.find('.item-effects-panel .active-effect-row').on('contextmenu', async (event) => {
        event.preventDefault();
        const effectId = event.currentTarget.dataset.effectId;
        if (!effectId) return;
        await this.item.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        this.render();
      }).click((event) => {
        if (event.target.closest('input, button')) return;
        const effect = this.item.effects.get(event.currentTarget.dataset.effectId);
        if (effect) effect.sheet?.render(true);
      });
      html.find('.item-effects-panel .active-effect-quantity').change(async (event) => {
        const effect = this.item.effects.get(event.currentTarget.dataset.effectId);
        if (!effect) return;
        await effect.update({ 'flags.d100-system.quantity': Math.max(0, Number(event.currentTarget.value) || 0) });
        this.render();
      });
      html.find('.item-effects-panel.active-effect-drop-zone').on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      }).on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      }).on('drop', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const data = getDragItemData(event);
        if (!data || data.type !== 'ActiveEffect') return;
        const effect = await ActiveEffect.fromDropData(data);
        if (!effect) return;
        await this.item.createEmbeddedDocuments('ActiveEffect', [effect.toObject()]);
        this.render();
      });

      html.find('.category-trait-drop-zone').on('dragenter dragover', (event) => {
        event.preventDefault();
        event.currentTarget.classList.add('drag-over');
      }).on('dragleave drop', (event) => {
        event.currentTarget.classList.remove('drag-over');
      }).on('drop', this._onCategoryTraitDrop.bind(this));

      html.find('.category-trait-open').click((event) => {
        event.preventDefault();
        event.stopPropagation();
        const uuid = event.currentTarget.dataset.entryUuid;
        if (!uuid) return;
        fromUuid(uuid).then((traitItem) => traitItem?.sheet?.render(true));
      });

      html.find('.category-trait-row').on('contextmenu', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this._editMode) return;
        const bucketKey = event.currentTarget.dataset.bucketKey;
        const uuid = event.currentTarget.dataset.entryUuid;
        const bucket = categoryTraitBucketDefs.find((entry) => entry.key === bucketKey);
        if (!bucket || !uuid) return;
        const existing = Array.isArray(this.item.system?.[bucket.field]) ? foundry.utils.deepClone(this.item.system[bucket.field]) : [];
        const filtered = existing.filter((entry) => entry.uuid !== uuid);
        await this.item.update({ [`system.${bucket.field}`]: filtered });
        this.render();
      });
    }

    async _onCategoryTraitDrop(event) {
      event.preventDefault();
      event.stopPropagation();
      if (this.item.type !== 'category') return;
      if (!this._editMode) {
        ui.notifications.warn('Enable Edit Mode to modify this Category.');
        return;
      }

      const bucketKey = event.currentTarget.dataset.bucketKey;
      const bucket = categoryTraitBucketDefs.find((entry) => entry.key === bucketKey);
      if (!bucket) return;

      const data = getDragItemData(event);
      const dragType = data?.type ?? data?.documentType ?? data?.document?.type ?? data?.data?.type;
      if (!data || (dragType !== 'Item' && dragType !== 'item')) return;

      let droppedItem = typeof Item.fromDropData === 'function' ? await Item.fromDropData(data) : null;
      if (!droppedItem && data.uuid) droppedItem = await fromUuid(data.uuid);
      if (!droppedItem || droppedItem.type !== 'trait') {
        ui.notifications.warn('Only Trait items can be added to a Category.');
        return;
      }

      const existing = Array.isArray(this.item.system?.[bucket.field]) ? foundry.utils.deepClone(this.item.system[bucket.field]) : [];
      if (existing.some((entry) => entry.uuid === droppedItem.uuid)) {
        ui.notifications.warn(`${droppedItem.name} is already in ${bucket.label}.`);
        return;
      }

      existing.push({
        uuid: droppedItem.uuid,
        name: droppedItem.name,
        img: droppedItem.img,
        description: String(droppedItem.system?.description ?? '').trim(),
        // Captured alongside name/description so an NPC's own chosen copy (see
        // D100ActorSheet's choose-Category-Traits flow) can carry, and later edit, its
        // own independent Area of Effect configuration rather than only being able to
        // read/use whatever the original Trait item itself still has configured.
        areaOfEffect: !!droppedItem.system?.areaOfEffect,
        areaShape: droppedItem.system?.areaShape ?? 'rect',
        areaSize: Number(droppedItem.system?.areaSize) || 1,
        areaColor: droppedItem.system?.areaColor ?? '#6366f1',
        areaRayLength: Number(droppedItem.system?.areaRayLength) || 1,
        areaRayWidth: Number(droppedItem.system?.areaRayWidth) || 1
      });

      await this.item.update({ [`system.${bucket.field}`]: existing });
      this.render();
    }
  }

  class D100HazardSheet extends ActorSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        classes: ['d100-system', 'sheet', 'actor', 'hazard-sheet'],
        template: 'systems/d100-system/templates/actor/hazard-sheet.hbs',
        width: 440,
        height: 520
      });
    }

    getData() {
      const context = super.getData();
      const system = context.actor.system ?? {};
      this._editMode = this._editMode ?? true;
      context.isEditMode = !!this._editMode;
      this._resistanceOpen = this._resistanceOpen ?? true;
      context.resistanceOpen = !!this._resistanceOpen;
      context.system = system;

      const resistanceValues = system.resistance && typeof system.resistance === 'object' ? system.resistance : {};
      context.resistanceRows = resistanceTypeOptions.map((option) => {
        const type = String(option.value).trim().toLowerCase();
        const value = Number(resistanceValues[type]) || 0;
        return { type, value, label: option.label };
      });

      context.healthValue = Number(system.health?.value) || 0;
      context.healthMax = Number(system.health?.max) || 0;
      context.healthPercent = context.healthMax > 0 ? Math.min(100, Math.max(0, (context.healthValue / context.healthMax) * 100)) : 0;
      context.degreeValue = Number(system.degreeOfSuccess?.value) || 0;
      context.degreeMax = Number(system.degreeOfSuccess?.max) || 0;
      context.degreePercent = context.degreeMax > 0 ? Math.min(100, Math.max(0, (context.degreeValue / context.degreeMax) * 100)) : 0;

      context.hazardActions = [...(context.actor.items ?? [])]
        .filter((item) => item.type === 'npcAction')
        .map((item) => {
          const recharge = Math.max(0, Math.floor(Number(item.system?.recharge) || 0));
          const recharging = recharge > 0 && !!item.flags?.['d100-system']?.recharging;
          const rechargeProgress = recharging
            ? Math.min(recharge, Math.max(0, Math.floor(Number(item.flags?.['d100-system']?.rechargeProgress) || 0)))
            : recharge;
          const effectType = String(item.system?.effectType ?? 'healing');
          return {
            id: item.id,
            name: item.name || 'Action',
            range: Number(item.system?.range) || 0,
            trigger: String(item.system?.trigger ?? '').trim(),
            dice: String(item.system?.dice ?? '').trim(),
            effectLabel: effectType === 'healing' ? 'Healing' : `${getResistanceTypeLabel(effectType)} Damage`,
            recharge,
            rechargeProgress,
            rechargePercent: recharge > 0 ? Math.min(100, (rechargeProgress / recharge) * 100) : 0,
            hasRecharge: recharge > 0,
            usable: !recharging
          };
        });

      return context;
    }

    activateListeners(html) {
      super.activateListeners(html);
      if (!this.isEditable) return;

      html.find('[data-edit-toggle]').change((event) => {
        this._editMode = event.currentTarget.checked;
        this.render();
      });

      html.find('.hazard-resistance-block').on('toggle', (event) => {
        this._resistanceOpen = event.currentTarget.open;
      });

      html.find('.vital-field').change(async (event) => {
        const path = event.currentTarget.dataset.vitalPath;
        if (!path) return;
        let value = Number(event.currentTarget.value);
        if (!Number.isFinite(value)) value = 0;
        if (path === 'system.health.value') {
          value = Math.max(0, Math.min(value, Number(this.actor.system.health?.max) || 0));
        }
        await this.actor.update({ [path]: value });
        this.render();
      });

      html.find('.hazard-degree-adjust').click(async (event) => {
        const direction = Number(event.currentTarget.dataset.direction) || 0;
        const current = Number(this.actor.system.degreeOfSuccess?.value) || 0;
        const max = Number(this.actor.system.degreeOfSuccess?.max) || 0;
        let next = Math.max(0, current + direction);
        if (max > 0) next = Math.min(max, next);
        await this.actor.update({ 'system.degreeOfSuccess.value': next });
        this.render();
      });

      html.find('.hazard-action-use').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        try {
          const item = this.actor.items.get(event.currentTarget.dataset.itemId);
          if (!item) return;
          const executed = await executeNpcAction(this.actor, item, { skillCheck: null });
          if (!executed) ui.notifications.warn(`${item.name} could not be used (it may still be recharging).`);
          this.render();
        } catch (error) {
          console.error('Songs & Swords | Hazard Action roll failed', error);
          ui.notifications.error('Something went wrong rolling that Action. See console (F12) for details.');
        }
      });

      html.find('.hazard-action-remove').click(async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const itemId = event.currentTarget.dataset.itemId;
        if (!itemId) return;
        await this.actor.deleteEmbeddedDocuments('Item', [itemId]);
        this.render();
      });

      html.find('.npc-action-row').click((event) => {
        if (event.target.closest('button')) return;
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        item?.sheet?.render(true);
      });
    }
  }

  class D100ShopSheet extends ActorSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        classes: ['d100-system', 'sheet', 'actor', 'shop-sheet'],
        template: 'systems/d100-system/templates/actor/shop-sheet.hbs',
        width: 520,
        height: 560
      });
    }

    getData() {
      const context = super.getData();
      const system = context.actor.system ?? {};
      context.system = system;
      context.isGM = !!game.user.isGM;
      const priceModifier = Math.max(0, Number(system.priceModifier) || 0);
      context.priceModifier = priceModifier;

      context.shopItems = [...(context.actor.items ?? [])]
        .filter((item) => ['gear', 'weapon', 'armor'].includes(item.type))
        .map((item) => {
          const baseCopper = currencyToCopper(item.system);
          const finalCopper = Math.round(baseCopper * priceModifier / 100);
          const price = copperToCurrency(finalCopper);
          const priceLabel = [
            price.gold ? `${price.gold}g` : null,
            price.silver ? `${price.silver}s` : null,
            price.copper ? `${price.copper}c` : null
          ].filter(Boolean).join(' ') || '0c';
          return {
            id: item.id,
            name: item.name,
            img: item.img,
            quantity: Math.max(0, Math.floor(Number(item.system?.quantity) || 0)),
            price,
            priceLabel
          };
        });

      return context;
    }

    activateListeners(html) {
      super.activateListeners(html);

      // Foundry's base ActorSheet disables every native form control (input/select/
      // textarea/button, often via a disabled <fieldset> wrapping the whole form) when
      // the viewer isn't an Owner of the document. Buying works over a socket rather
      // than direct writes to the shop, so it needs to stay usable for Observer-level
      // viewers — the buy controls are plain clickable <a> elements specifically to
      // avoid being swept up in that automatic disabling.
      html.find('.shop-buy-quantity-increase').click((event) => {
        event.preventDefault();
        const stepper = event.currentTarget.closest('.shop-buy-quantity-stepper');
        if (stepper?.classList.contains('is-disabled')) return;
        const row = event.currentTarget.closest('.shop-item-row');
        const item = this.actor.items.get(row?.dataset.itemId);
        const maxQuantity = Math.max(1, Math.floor(Number(item?.system?.quantity) || 1));
        const valueEl = stepper.querySelector('.shop-buy-quantity-value');
        const next = Math.min(maxQuantity, (Math.max(1, Math.floor(Number(valueEl.dataset.quantity) || 1))) + 1);
        valueEl.dataset.quantity = next;
        valueEl.textContent = next;
      });
      html.find('.shop-buy-quantity-decrease').click((event) => {
        event.preventDefault();
        const stepper = event.currentTarget.closest('.shop-buy-quantity-stepper');
        if (stepper?.classList.contains('is-disabled')) return;
        const valueEl = stepper.querySelector('.shop-buy-quantity-value');
        const next = Math.max(1, (Math.max(1, Math.floor(Number(valueEl.dataset.quantity) || 1))) - 1);
        valueEl.dataset.quantity = next;
        valueEl.textContent = next;
      });

      html.find('.shop-item-name').click((event) => {
        event.preventDefault();
        const item = this.actor.items.get(event.currentTarget.dataset.itemId);
        item?.sheet?.render(true);
      });

      if (this.isEditable && game.user.isGM) {
        html.find('.vital-field').change(async (event) => {
          const path = event.currentTarget.dataset.vitalPath;
          if (!path) return;
          let value = Number(event.currentTarget.value);
          if (!Number.isFinite(value)) value = 0;
          await this.actor.update({ [path]: value });
          this.render();
        });
        html.find('.shop-item-quantity').change(async (event) => {
          const item = this.actor.items.get(event.currentTarget.dataset.itemId);
          if (!item) return;
          const value = Math.max(0, Math.floor(Number(event.currentTarget.value) || 0));
          await item.update({ 'system.quantity': value });
          this.render();
        });
        html.find('.shop-item-remove').click(async (event) => {
          event.preventDefault();
          const itemId = event.currentTarget.dataset.itemId;
          if (!itemId) return;
          await this.actor.deleteEmbeddedDocuments('Item', [itemId]);
          this.render();
        });
      }

      html.find('.shop-item-buy').click(async (event) => {
        event.preventDefault();
        if (event.currentTarget.classList.contains('is-disabled')) return;
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;

        const row = event.currentTarget.closest('.shop-item-row');
        const quantityValueEl = row?.querySelector('.shop-buy-quantity-value');
        const desiredQuantity = Math.max(1, Math.floor(Number(quantityValueEl?.dataset.quantity) || 1));

        const buyer = game.user.character;
        if (!buyer) {
          ui.notifications.warn('You have no character assigned to buy with. Ask your GM to assign one to your user.');
          return;
        }

        const priceModifier = Math.max(0, Number(this.actor.system?.priceModifier) || 0);
        const baseCopper = currencyToCopper(item.system);
        const unitPriceCopper = Math.round(baseCopper * priceModifier / 100);
        const totalPriceCopper = unitPriceCopper * desiredQuantity;

        const buyerCopper = currencyToCopper(buyer.system?.currency);
        if (buyerCopper < totalPriceCopper) {
          ui.notifications.warn(`${buyer.name} doesn't have enough currency for that purchase.`);
          return;
        }

        const availableQuantity = Math.max(0, Math.floor(Number(item.system?.quantity) || 0));
        if (availableQuantity < desiredQuantity) {
          ui.notifications.warn(`Only ${availableQuantity} in stock.`);
          return;
        }

        // Deduct currency and add the purchased item locally — the buyer owns their own
        // character, so both of these always work regardless of what permission they
        // have on the shop itself.
        await buyer.update({ 'system.currency': copperToCurrency(buyerCopper - totalPriceCopper) });
        await addPurchasedItemToInventory(buyer, item, desiredQuantity);

        const purchaseRequest = {
          type: 'shopPurchase',
          shopId: this.actor.id,
          itemId: item.id,
          quantity: desiredQuantity,
          buyerId: buyer.id,
          buyerName: buyer.name,
          totalPriceCopper,
          userId: game.user.id
        };

        if (game.user.isGM) {
          await processShopPurchase(purchaseRequest);
        } else {
          // Only the GM is guaranteed write access to the shop's item quantity, so hand
          // the actual stock update off to them via a whispered relay message rather
          // than attempting it here.
          await sendD100Relay('shopPurchase', purchaseRequest, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
        }
        this.render();
      });
    }
  }

  class D100GroupSheet extends ActorSheet {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        classes: ['d100-system', 'sheet', 'actor', 'group-sheet'],
        template: 'systems/d100-system/templates/actor/group-sheet.hbs',
        width: 560,
        height: 600
      });
    }

    getData() {
      const context = super.getData();
      const system = context.actor.system ?? {};
      context.system = system;
      context.isGM = !!game.user.isGM;

      const memberIds = Array.isArray(system.memberIds) ? system.memberIds : [];
      context.members = memberIds
        .map((id) => game.actors.get(id))
        .filter(Boolean)
        .map((actor) => {
          const actorSystem = actor.system ?? {};
          let professionName = '';
          let raceName = '';
          if (actor.type === 'npc') {
            // NPCs have no Profession/Race items — show their Category and Role in those
            // same two columns instead, so the table stays unified for a mixed group.
            // Category, like Profession/Race on a character, is an embedded Item (type
            // "category") rather than a plain system field — system.category is not what
            // the NPC sheet itself actually populates or displays.
            const category = [...(actor.items ?? [])]
              .filter((item) => item.type === 'category')
              .sort((a, b) => (Number(b._stats?.modifiedTime ?? 0) - Number(a._stats?.modifiedTime ?? 0)))[0];
            professionName = category?.name ?? '';
            raceName = npcRoleOptions.find((option) => option.value === actorSystem.role)?.label ?? String(actorSystem.role ?? '').trim();
          } else {
            const profession = [...(actor.items ?? [])]
              .filter((item) => item.type === 'profession')
              .sort((a, b) => (Number(b._stats?.modifiedTime ?? 0) - Number(a._stats?.modifiedTime ?? 0)))[0];
            const race = [...(actor.items ?? [])]
              .filter((item) => item.type === 'race')
              .sort((a, b) => (Number(b._stats?.modifiedTime ?? 0) - Number(a._stats?.modifiedTime ?? 0)))[0];
            professionName = profession?.name ?? '';
            raceName = race?.name ?? actorSystem.race ?? '';
          }
          return {
            id: actor.id,
            name: actor.name,
            img: actor.img,
            level: actor.type === 'character' || actor.type === 'npc' ? Math.max(1, Number(actorSystem.level) || 1) : null,
            professionName,
            raceName,
            healthValue: Math.max(0, Number(actorSystem.health?.value) || 0),
            healthMax: calculateHealthMax(actor),
            scars: Math.max(0, Number(actorSystem.scars) || 0)
          };
        });

      context.inventoryItems = [...(context.actor.items ?? [])]
        .filter((item) => ['gear', 'weapon', 'armor'].includes(item.type))
        .map((item) => ({
          id: item.id,
          name: item.name,
          img: item.img,
          quantity: Math.max(0, Math.floor(Number(item.system?.quantity) || 0))
        }));

      context.projects = (Array.isArray(system.projects) ? system.projects : []).map((project) => {
        const conductor = game.actors.get(project.conductorId);
        const progress = Math.max(0, Number(project.progress) || 0);
        const progressMax = Math.max(1, Number(project.progressMax) || 1);
        return {
          id: project.id,
          name: project.name ?? '',
          conductorId: project.conductorId ?? '',
          conductorName: conductor?.name ?? '',
          progress,
          progressMax,
          percent: Math.min(100, Math.round((progress / progressMax) * 100))
        };
      });
      // The conductor dropdown offers this group's own members — a project is something
      // one of them is off conducting, so the pool of choices is deliberately the same
      // list as the Members tab rather than every actor in the world.
      context.memberOptions = context.members.map((member) => ({ id: member.id, name: member.name }));

      context.activeGroupTab = this._activeGroupTab ?? 'members';

      return context;
    }

    // Accepts a dropped Actor (from the Actors directory or a token) and adds it to this
    // group's member list, rather than the default ActorSheet behavior (which has no
    // built-in handling for an Actor being dropped onto another Actor's sheet).
    //
    // NPCs are often reusable "templates" for a monster type (one Goblin actor standing
    // in for several individual goblins in an encounter), so dropping one offers to add
    // several independent copies at once — each its own Actor document (via clone(), so
    // Foundry handles stripping the source _id and any other internal bookkeeping) rather
    // than the same actor ID repeated, since a repeated ID would mean every "copy" shares
    // the exact same Health, Scars, etc. rather than tracking them separately. Characters
    // and other actor types stay single-instance, matching the prior behavior.
    async _onDropActor(event, data) {
      if (!this.actor.isOwner) return false;
      const droppedActor = await Actor.implementation.fromDropData(data);
      if (!droppedActor) return false;
      const memberIds = Array.isArray(this.actor.system.memberIds) ? [...this.actor.system.memberIds] : [];

      if (droppedActor.type === 'npc') {
        const quantity = await promptForNumber(`Add ${droppedActor.name}`, 'How many copies to add?', 1);
        if (!quantity) return false;

        if (quantity === 1) {
          if (memberIds.includes(droppedActor.id)) {
            ui.notifications.warn(`${droppedActor.name} is already in this group.`);
            return false;
          }
          memberIds.push(droppedActor.id);
        } else {
          // Number past this group's existing same-named copies, so a second batch of
          // drops for the same NPC doesn't collide with names from an earlier one.
          const escapedName = droppedActor.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const namePattern = new RegExp(`^${escapedName} \\((\\d+)\\)$`);
          let highestExisting = 0;
          for (const id of memberIds) {
            const match = game.actors.get(id)?.name.match(namePattern);
            if (match) highestExisting = Math.max(highestExisting, Number(match[1]));
          }
          for (let i = 1; i <= quantity; i++) {
            const copyNumber = highestExisting + i;
            const created = await droppedActor.clone(
              { name: `${droppedActor.name} (${copyNumber})`, folder: droppedActor.folder?.id ?? null },
              { save: true, keepId: false }
            );
            if (created) memberIds.push(created.id);
          }
        }
      } else {
        if (memberIds.includes(droppedActor.id)) {
          ui.notifications.warn(`${droppedActor.name} is already in this group.`);
          return false;
        }
        memberIds.push(droppedActor.id);
      }

      await this.actor.update({ 'system.memberIds': memberIds });
    }

    activateListeners(html) {
      super.activateListeners(html);

      html.find('.group-tab-nav [data-tab]').click((event) => {
        event.preventDefault();
        this._activeGroupTab = event.currentTarget.dataset.tab;
        this.render();
      });

      html.find('.group-member-open').click((event) => {
        event.preventDefault();
        const actor = game.actors.get(event.currentTarget.dataset.memberId);
        actor?.sheet?.render(true);
      });

      if (this.isEditable && game.user.isGM) {
        html.find('.group-rest').click(async (event) => {
          event.preventDefault();
          const restType = event.currentTarget.dataset.restType === 'long' ? 'long' : 'short';
          const memberIds = Array.isArray(this.actor.system.memberIds) ? this.actor.system.memberIds : [];
          const members = memberIds.map((id) => game.actors.get(id)).filter(Boolean);
          if (!members.length) {
            ui.notifications.warn('This group has no members to rest.');
            return;
          }
          const confirmed = await Dialog.confirm({
            title: `${restType === 'long' ? 'Long' : 'Short'} Rest`,
            content: `<p>Force all ${members.length} member(s) of this group to take a ${restType === 'long' ? 'Long' : 'Short'} Rest?</p>`,
            defaultYes: false
          });
          if (!confirmed) return;
          for (const member of members) {
            await performActorRest(member, restType);
          }
          this.render();
        });
        html.find('.group-place-on-scene').click(async (event) => {
          event.preventDefault();
          const memberIds = Array.isArray(this.actor.system.memberIds) ? this.actor.system.memberIds : [];
          const members = memberIds.map((id) => game.actors.get(id)).filter(Boolean);
          if (!members.length) {
            ui.notifications.warn('This group has no members to place.');
            return;
          }
          await placeGroupMembersOnScene(members);
        });
        html.find('.group-member-remove').click(async (event) => {
          event.preventDefault();
          const memberIds = (this.actor.system.memberIds ?? []).filter((id) => id !== event.currentTarget.dataset.memberId);
          await this.actor.update({ 'system.memberIds': memberIds });
          this.render();
        });
        html.find('.group-item-remove').click(async (event) => {
          event.preventDefault();
          const itemId = event.currentTarget.dataset.itemId;
          if (itemId) await this.actor.deleteEmbeddedDocuments('Item', [itemId]);
          this.render();
        });

        html.find('.group-project-add').click(async (event) => {
          event.preventDefault();
          const projects = foundry.utils.deepClone(this.actor.system.projects ?? []);
          projects.push({
            id: foundry.utils.randomID(),
            name: 'New Project',
            conductorId: '',
            progress: 0,
            progressMax: 10
          });
          await this.actor.update({ 'system.projects': projects });
          this.render();
        });

        html.find('.group-project-remove').click(async (event) => {
          event.preventDefault();
          const projectId = event.currentTarget.dataset.projectId;
          const projects = (this.actor.system.projects ?? []).filter((project) => project.id !== projectId);
          await this.actor.update({ 'system.projects': projects });
          this.render();
        });

        html.find('.group-project-field').on('change', async (event) => {
          const el = event.currentTarget;
          const projectId = el.dataset.projectId;
          const field = el.dataset.field;
          if (!projectId || !field) return;
          const projects = foundry.utils.deepClone(this.actor.system.projects ?? []);
          const project = projects.find((entry) => entry.id === projectId);
          if (!project) return;
          project[field] = (field === 'progress' || field === 'progressMax')
            ? Math.max(0, Number(el.value) || 0)
            : el.value;
          await this.actor.update({ 'system.projects': projects });
          this.render();
        });
      }

      // "Take" uses plain clickable <a> elements rather than a native <button>, same
      // reasoning as the Shop sheet's Buy control: Foundry disables every native form
      // control for viewers who aren't an Owner of the document, but taking an item works
      // over a relay to the GM rather than a direct write, so it needs to stay usable for
      // Observer-level group members too.
      html.find('.group-item-take').click(async (event) => {
        event.preventDefault();
        if (event.currentTarget.classList.contains('is-disabled')) return;
        const itemId = event.currentTarget.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) return;

        const recipient = game.user.character;
        if (!recipient) {
          ui.notifications.warn('You have no character assigned to take items with. Ask your GM to assign one to your user.');
          return;
        }

        const availableQuantity = Math.max(0, Math.floor(Number(item.system?.quantity) || 0));
        if (availableQuantity < 1) {
          ui.notifications.warn('That item is out of stock in this group\'s inventory.');
          return;
        }

        const takeRequest = {
          groupId: this.actor.id,
          itemId: item.id,
          quantity: 1,
          recipientId: recipient.id,
          recipientName: recipient.name,
          userId: game.user.id
        };

        if (game.user.isGM) {
          await processGroupItemTake(takeRequest);
        } else {
          await sendD100Relay('groupItemTake', takeRequest, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
        }
        this.render();
      });
    }
  }

  Actors.unregisterSheet('core', ActorSheet);
  Actors.registerSheet('d100-system', D100ActorSheet, {
    types: ['character', 'npc'],
    makeDefault: true,
    label: 'Songs & Swords Actor Sheet'
  });

  Actors.registerSheet('d100-system', D100HazardSheet, {
    types: ['hazard'],
    makeDefault: true,
    label: 'Songs & Swords Hazard Sheet'
  });

  Actors.registerSheet('d100-system', D100ShopSheet, {
    types: ['shop'],
    makeDefault: true,
    label: 'Songs & Swords Shop Sheet'
  });

  Actors.registerSheet('d100-system', D100GroupSheet, {
    types: ['group'],
    makeDefault: true,
    label: 'Songs & Swords Group Sheet'
  });

  // Keeps any open Group sheet live-updated — its member rows (Health, Scars, etc.) and
  // its own Shared Inventory both reflect data living on *other* documents (each member
  // actor, and the Group's own items), neither of which automatically triggers a re-render
  // of the Group sheet itself the way editing a field on the sheet's own actor would.
  function refreshOpenGroupSheets(affectedActorId) {
    for (const app of Object.values(ui.windows)) {
      if (!(app instanceof D100GroupSheet) || !app.rendered) continue;
      const memberIds = Array.isArray(app.actor.system?.memberIds) ? app.actor.system.memberIds : [];
      if (app.actor.id === affectedActorId || memberIds.includes(affectedActorId)) {
        app.render(false);
      }
    }
  }
  Hooks.on('updateActor', (actor) => refreshOpenGroupSheets(actor.id));
  Hooks.on('createItem', (item) => { if (item.parent) refreshOpenGroupSheets(item.parent.id); });
  Hooks.on('updateItem', (item) => { if (item.parent) refreshOpenGroupSheets(item.parent.id); });
  Hooks.on('deleteItem', (item) => { if (item.parent) refreshOpenGroupSheets(item.parent.id); });

  Items.registerSheet('d100-system', D100ItemSheet, {
    types: ['gear', 'weapon', 'armor', 'talent', 'profession', 'race', 'spell', 'trait', 'npcAction', 'category', 'weaponTechnique'],
    makeDefault: true,
    label: 'Songs & Swords Item Sheet'
  });

  CONFIG.Actor.documentClass = D100Actor;
  CONFIG.Combat.documentClass = D100Combat;

  Hooks.on('combatStart', async (combat) => {
    if (!game.user.isGM || !(combat instanceof D100Combat)) return;
    await combat.update({
      'flags.d100-system.actedCombatants': [],
      'flags.d100-system.completedTurnCounts': new foundry.data.operators.ForcedDeletion(),
      'flags.d100-system.completedTurnRound': new foundry.data.operators.ForcedDeletion(),
      'flags.d100-system.combatStarted': false
    });
  });

  let d100PreviousCombatantId = null;
  // GM-client-only cache of each token's last known position, used purely to compute the
  // distance moved between updateToken events (Foundry's hook doesn't hand over the old
  // position directly).
  const d100LastTokenPosition = new Map();

  Hooks.on('preUpdateCombat', (combat, changes) => {
    if (!(combat instanceof D100Combat)) return;
    if (typeof changes.turn === 'undefined' && typeof changes.round === 'undefined') return;
    d100PreviousCombatantId = combat.combatant?.id ?? null;
  });

  Hooks.on('updateCombat', (combat, changes) => {
    if (!(combat instanceof D100Combat)) return;

    const changesActivationState = typeof changes.turn !== 'undefined'
      || typeof changes.round !== 'undefined'
      || !!changes.flags?.['d100-system'];
    if (!changesActivationState) return;

    if (game.user.isGM && (typeof changes.turn !== 'undefined' || typeof changes.round !== 'undefined')) {
      const previousCombatant = d100PreviousCombatantId ? combat.combatants.get(d100PreviousCombatantId) : null;
      const newCombatant = combat.combatant;
      (async () => {
        if (previousCombatant?.actor && previousCombatant.id !== newCombatant?.id) {
          await processEndOfTurnConditions(previousCombatant.actor);
        }
        if (newCombatant?.actor && newCombatant.id !== previousCombatant?.id) {
          await processStartOfTurnConditions(newCombatant.actor);
          if (newCombatant.flags?.['d100-system']?.reactionUsed) {
            await newCombatant.update({ 'flags.d100-system.reactionUsed': false });
            await syncReactionUsedIndicator(newCombatant);
          }
          // Reset movement tracking for the start of this combatant's own turn.
          if (newCombatant.flags?.['d100-system']?.movedDistance || newCombatant.flags?.['d100-system']?.overMoved) {
            await newCombatant.update({ 'flags.d100-system.movedDistance': 0, 'flags.d100-system.overMoved': false });
            await syncOverMovedIndicator(newCombatant);
          }
        }
      })();
      d100PreviousCombatantId = newCombatant?.id ?? null;
    }

    if (typeof changes.round !== 'undefined') {
      combat.combatants.forEach((combatant) => combatant.actor?.sheet?.render(false));
    }
    ui.combat?.render({ force: true });
  });

  Hooks.on('deleteCombat', (combat) => {
    if (!(combat instanceof D100Combat) || !game.user.isGM) return;
    (async () => {
      for (const combatant of combat.combatants) {
        await syncReactionUsedIndicator({ actor: combatant.actor, flags: { 'd100-system': { reactionUsed: false } } });
      }
    })();
  });

  Hooks.on('renderCombatTracker', (tracker, html) => {
    const combat = tracker.viewed ?? game.combat;
    if (!(combat instanceof D100Combat)) return;

    html.querySelectorAll('.combat-control[data-control="rollAll"], .combat-control[data-control="rollNPC"], .combat-control[data-control="roll"], .combat-control[data-control="nextTurn"], [data-control="rollAll"], [data-control="rollNPC"], [data-control="nextTurn"], [data-action="rollInitiative"], [data-action="rollAll"], [data-action="rollNPC"], [data-action="nextTurn"]').forEach((element) => {
      element.style.display = 'none';
    });

    const controls = html.querySelector('.combat-controls, .encounter-controls, footer');
    if (controls && !controls.querySelector('.d100-complete-active-turn')) {
      controls.insertAdjacentHTML('afterbegin', '<button type="button" class="d100-complete-active-turn"><i class="fas fa-check"></i> Complete Active Turn</button>');
    }
    const completeButton = html.querySelector('.d100-complete-active-turn');
    if (completeButton) {
      completeButton.disabled = !combat.flags?.['d100-system']?.combatStarted || !combat.combatant;
      if (!completeButton.dataset.d100Bound) {
        completeButton.dataset.d100Bound = 'true';
        completeButton.addEventListener('click', async (event) => {
          event.preventDefault();
          await combat.completeActiveTurn();
        });
      }
    }

    const unactedIds = combat.getUnactedCombatantIds();
    const eligibleIds = combat.getEligibleNextCombatantIds();
    html.querySelectorAll('[data-combatant-id]').forEach((element) => {
      const combatant = combat.combatants.get(element.dataset.combatantId);
      const isUnacted = unactedIds.includes(element.dataset.combatantId);
      const isEligible = eligibleIds.includes(element.dataset.combatantId);
      const disposition = Number(combatant?.token?.disposition ?? CONST.TOKEN_DISPOSITIONS?.NEUTRAL ?? 0);

      element.querySelector('.d100-combatant-vitals')?.remove();

      if (combatant?.actor?.type === 'character') {
        const movedDistance = Math.max(0, Number(combatant.flags?.['d100-system']?.movedDistance) || 0);
        const movementLimit = calculateActorTotalMovement(combatant.actor);
        const overMoved = !!combatant.flags?.['d100-system']?.overMoved;

        element.insertAdjacentHTML('beforeend', `
          <div class="d100-combatant-vitals">
            <span class="d100-movement-display ${overMoved ? 'is-over-moved' : ''}" title="Squares moved this turn">Moved ${movedDistance}/${movementLimit}<button type="button" class="d100-reset-movement" data-combatant-id="${combatant.id}" title="Reset movement tracking">↺</button></span>
            ${combatant.flags?.['d100-system']?.reactionUsed ? '<span class="d100-reaction-used" title="Reaction Used"><i class="fas fa-pause"></i> Reaction Used</span>' : ''}
          </div>
        `);
      } else if (combatant?.actor?.type === 'npc') {
        const turnAllowance = combat.getTurnAllowance(combatant);
        const remainingTurns = combat.getRemainingTurnCount(combatant);
        const movedDistance = Math.max(0, Number(combatant.flags?.['d100-system']?.movedDistance) || 0);
        const movementLimit = calculateActorTotalMovement(combatant.actor);
        const overMoved = !!combatant.flags?.['d100-system']?.overMoved;

        element.insertAdjacentHTML('beforeend', `
          <div class="d100-combatant-vitals">
            <span>Turns ${remainingTurns}/${turnAllowance}</span>
            <span class="d100-movement-display ${overMoved ? 'is-over-moved' : ''}" title="Squares moved this turn">Moved ${movedDistance}/${movementLimit}<button type="button" class="d100-reset-movement" data-combatant-id="${combatant.id}" title="Reset movement tracking">↺</button></span>
            ${combatant.flags?.['d100-system']?.reactionUsed ? '<span class="d100-reaction-used" title="Reaction Used"><i class="fas fa-pause"></i> Reaction Used</span>' : ''}
          </div>
        `);
      }

      element.classList.remove(
        'd100-eligible-combatant',
        'd100-unacted-player',
        'd100-unacted-friendly-npc',
        'd100-unacted-neutral-npc',
        'd100-unacted-hostile-npc',
        'd100-unacted-secret-npc'
      );
      if (!isEligible) {
        element.querySelector('.d100-select-turn')?.remove();
      }
      if (!isUnacted || !combatant) return;

      if (!combat._isNpcTurn(combatant)) {
        element.classList.add('d100-unacted-player');
      } else if (disposition === (CONST.TOKEN_DISPOSITIONS?.HOSTILE ?? -1)) {
        element.classList.add('d100-unacted-hostile-npc');
      } else if (disposition === (CONST.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1)) {
        element.classList.add('d100-unacted-friendly-npc');
      } else if (disposition === (CONST.TOKEN_DISPOSITIONS?.SECRET ?? -2)) {
        element.classList.add('d100-unacted-secret-npc');
      } else {
        element.classList.add('d100-unacted-neutral-npc');
      }

      if (isEligible && !element.querySelector('.d100-select-turn')) {
        element.insertAdjacentHTML('beforeend', '<button type="button" class="d100-select-turn" title="Start this turn" aria-label="Start this turn"><i class="fas fa-play"></i></button>');
      }
    });

    html.querySelectorAll('.d100-select-turn').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const combatantId = event.currentTarget.closest('[data-combatant-id]')?.dataset.combatantId;
        if (combatantId) await combat.selectCombatantTurn(combatantId);
      });
    });

    html.querySelectorAll('.d100-reset-movement').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const combatant = combat.combatants.get(event.currentTarget.dataset.combatantId);
        if (!combatant) return;
        await combatant.update({ 'flags.d100-system.movedDistance': 0, 'flags.d100-system.overMoved': false });
        await syncOverMovedIndicator(combatant);
        ui.combat?.render({ force: true });
      });
    });
  });

  // Binds every [[...]] chat-syntax button's click handler (damage/heal rolls, condition
  // apply, resource gain/loss, forced move, save/check, contest) plus the area-template
  // placement button. Extracted into its own function (rather than living only inside the
  // "renderChatMessageHTML" hook below) so it can also be called on non-chat-message HTML —
  // specifically the HUD's right-click detail dialogs, whose descriptions can contain this
  // same syntax but were never being bound at all since they aren't chat messages.
  // Shared by every Songs/Swords-prompting roll in this system (Save, Skill Check, NPC
  // Attribute Check, the inline [[save:...]]/[[check:...]]/[[contest:...]] chat-syntax
  // buttons, and the Group Save/Check call). Any Songs/Swords a Condition grants are
  // guaranteed, automatic contributions to the roll — not just a pre-filled suggestion
  // sitting in the same input the player could unknowingly overwrite or clear — so the
  // dialog's Songs/Swords fields represent only whatever ADDITIONAL amount the player
  // chooses to add on top (defaulting to 0), with the label naming the automatic
  // Condition amount separately. The returned totals always include both. Returns
  // { songs, swords } (each already Condition amount + the player's chosen extra), or
  // null if the dialog is cancelled.
  async function promptSongsSwords(actor, title) {
    const conditionBonus = calculateConditionOwnRollBonus(actor);
    return new Promise((resolve) => {
      new Dialog({
        title,
        content: `
          <div class="d100-system">
            <form>
              <div class="form-group">
                <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                <input type="number" name="songs" value="0" min="0" />
              </div>
              <div class="form-group">
                <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                <input type="number" name="swords" value="0" min="0" />
              </div>
            </form>
          </div>
        `,
        buttons: {
          roll: {
            label: 'Roll d100',
            callback: (dialogHtml) => {
              const root = dialogHtml?.[0] ?? dialogHtml;
              const form = root?.querySelector ? root.querySelector('form') : root;
              const data = new foundry.applications.ux.FormDataExtended(form).object;
              resolve({
                songs: conditionBonus.songs + Math.max(0, Number(data.songs) || 0),
                swords: conditionBonus.swords + Math.max(0, Number(data.swords) || 0)
              });
            }
          }
        },
        default: 'roll',
        close: () => resolve(null)
      }, { classes: ['dialog', 'd100-system'] }).render(true);
    });
  }

  function bindInlineEffectButtons(html) {
    html.querySelectorAll('[data-d100-area-template]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        await placeAreaTemplate({
          color: event.currentTarget.dataset.areaColor,
          size: event.currentTarget.dataset.areaSize,
          rayLength: event.currentTarget.dataset.areaRayLength,
          rayWidth: event.currentTarget.dataset.areaRayWidth,
          shape: event.currentTarget.dataset.areaConfigured === 'true' ? event.currentTarget.dataset.areaShape : ''
        });
      });
    });
    html.querySelectorAll('[data-apply-item-effects]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const sourceActor = game.actors.get(event.currentTarget.dataset.actorId);
        const sourceItem = sourceActor?.items.get(event.currentTarget.dataset.itemId);
        const targets = [...(game.user?.targets ?? [])].filter((token) => token.actor);
        if (!sourceItem || !targets.length) {
          ui.notifications.warn('Target one or more tokens before applying effects.');
          return;
        }
        const effects = getItemEffects(sourceItem);
        for (const token of targets) {
          const copies = effects.map((effect) => {
            const effectData = effect.toObject();
            effectData.flags = foundry.utils.mergeObject(effectData.flags ?? {}, {
              'd100-system': { sourceItemId: sourceItem.id, appliedFromChat: true }
            });
            return effectData;
          });
          if (!copies.length) continue;
          const payload = {
            actorId: token.actor.id,
            sceneId: token.document.parent?.id,
            tokenId: token.document.id,
            effectsData: copies
          };
          // Same reasoning as the damage/healing and condition handlers above: a player
          // targeting an actor they don't own has no permission to add Active Effects to
          // it directly, so this is relayed to the GM's client instead when needed.
          if (token.document.isOwner) {
            await processApplyItemEffects(payload);
          } else {
            await sendD100Relay('applyItemEffects', payload, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
          }
        }
      });
    });
    html.querySelectorAll('[data-apply-effect]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const amount = Math.max(0, Math.floor(Number(event.currentTarget.dataset.applyAmount) || 0));
        const damageType = String(event.currentTarget.dataset.applyType ?? 'healing').trim().toLowerCase();
        const half = event.currentTarget.dataset.applyHalf === 'true';
        const ignoreDefense = event.currentTarget.dataset.applyIgnoreDefense === 'true';
        const trackHealing = event.currentTarget.dataset.trackHealing === 'true';
        const healHealer = event.currentTarget.dataset.healHealer ?? '';
        const healSource = event.currentTarget.dataset.healSource ?? '';
        if (amount <= 0) return;
        const targets = [...(game.user?.targets ?? [])].filter((token) => token.actor);
        if (!targets.length) {
          ui.notifications.warn('Target one or more tokens before applying.');
          return;
        }
        for (const token of targets) {
          const payload = {
            actorId: token.actor.id,
            sceneId: token.document.parent?.id,
            tokenId: token.document.id,
            amount, damageType, half, ignoreDefense, trackHealing, healHealer, healSource
          };
          // A player applying damage/healing to an NPC (or another player's character)
          // they don't own has no permission to write that actor's Health directly —
          // relayed to the GM's client the same way Scar Rolls/shop purchases are. The
          // ownership check is on the *token* document, not token.actor, since for an
          // unlinked token the effective write permission follows the token (it owns its
          // own ActorDelta), not necessarily the shared base Actor.
          if (token.document.isOwner) {
            await processApplyEffect(payload);
          } else {
            await sendD100Relay('applyEffect', payload, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
          }
        }
      });
    });

    html.querySelectorAll('[data-inline-kind="roll"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        let formula = event.currentTarget.dataset.inlineFormula;
        const damageType = String(event.currentTarget.dataset.inlineType ?? 'damage').trim().toLowerCase();
        if (!formula) return;
        const isHealingPrompt = damageType === 'healing';
        let skipDiceParsing = false;
        if (formula === 'prompt') {
          const value = await promptForNumber(isHealingPrompt ? 'Healing Amount' : 'Damage Amount', 'Amount', 1);
          if (!value) return;
          formula = String(value);
        } else if (formula.startsWith('promptDice:')) {
          const base = formula.slice('promptDice:'.length);
          const diceCount = await promptForNumber(isHealingPrompt ? 'Healing Dice' : 'Damage Dice', 'Number of dice', 1);
          if (!diceCount) return;
          formula = applyPromptDiceCount(base, diceCount);
        } else if (formula.startsWith('promptMultiply:')) {
          const base = formula.slice('promptMultiply:'.length);
          const multiplier = await promptForNumber(isHealingPrompt ? 'Healing Multiplier' : 'Damage Multiplier', 'Multiplier', 1);
          if (!multiplier) return;
          formula = `(${parseDiceExpression(base)})*${multiplier}`;
          skipDiceParsing = true;
        }
        let roll;
        try {
          roll = await new Roll(skipDiceParsing ? formula : parseDiceExpression(formula)).evaluate();
        } catch (error) {
          console.error('Songs & Swords | Inline roll failed', error);
          ui.notifications.error(`Could not roll "${formula}". See console (F12) for details.`);
          return;
        }
        const isHealing = damageType === 'healing';
        const label = isHealing ? 'Healing' : `${getResistanceTypeLabel(damageType)} Damage`;
        await ChatMessage.create({
          content: buildStatusChatCard({
            icon: isHealing ? 'icons/magic/life/heart-cross-strong-flame-green.webp' : 'icons/skills/melee/strike-slashes-red.webp',
            title: label,
            bodyHtml: `<p>${roll.total} (${roll.formula})</p>${buildApplyEffectButton(roll.total, damageType)}`
          }),
          rolls: [roll]
        });
      });
    });

    html.querySelectorAll('[data-inline-kind="condition"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const conditionKey = event.currentTarget.dataset.inlineCondition;
        const def = CONDITION_DEFS[conditionKey];
        if (!def) return;
        const stacks = await resolveClickTimeValue(event.currentTarget.dataset.inlineStacks, `Apply ${def.label}`, 1);
        if (!stacks) return;
        const targetTokens = [...(game.user?.targets ?? [])].filter((token) => token.actor);
        if (!targetTokens.length) {
          ui.notifications.warn('Target one or more tokens before applying a condition.');
          return;
        }
        for (const token of targetTokens) {
          // A player targeting an NPC (or another player's character) they don't own has
          // no permission to write its Active Effects directly — relayed to the GM's
          // client instead. The summary message below still posts from this client
          // regardless, since posting a chat message needs no special permission.
          // Ownership is checked on the token document, not token.actor, since for an
          // unlinked token the effective write permission follows the token (it owns its
          // own ActorDelta) rather than necessarily the shared base Actor.
          if (token.document.isOwner) {
            await applyConditionToActor(token.actor, def.key, stacks);
          } else {
            await sendD100Relay('applyCondition', {
              actorId: token.actor.id,
              sceneId: token.document.parent?.id,
              tokenId: token.document.id,
              conditionKey: def.key,
              stacks
            }, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
          }
        }
        const stackLabel = def.stackable && stacks > 1 ? ` (x${stacks})` : '';
        await ChatMessage.create({
          content: buildStatusChatCard({
            icon: 'icons/magic/lightning/bolt-blue.webp',
            title: `${def.label}${stackLabel}`,
            bodyHtml: `<p>Applied to ${targetTokens.map((token) => token.actor.name).join(', ')}.</p>`
          })
        });
      });
    });

    html.querySelectorAll('[data-inline-kind="resource"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        let formula = event.currentTarget.dataset.inlineFormula;
        const direction = event.currentTarget.dataset.inlineDirection === 'loss' ? 'loss' : 'gain';
        if (!formula) return;

        let skipDiceParsing = false;
        if (formula.startsWith('promptDice:')) {
          const base = formula.slice('promptDice:'.length);
          const diceCount = await promptForNumber(direction === 'loss' ? 'Resource Loss Dice' : 'Resource Gain Dice', 'Number of dice', 1);
          if (!diceCount) return;
          formula = applyPromptDiceCount(base, diceCount);
        } else if (formula.startsWith('promptMultiply:')) {
          const base = formula.slice('promptMultiply:'.length);
          const multiplier = await promptForNumber(direction === 'loss' ? 'Resource Loss Multiplier' : 'Resource Gain Multiplier', 'Multiplier', 1);
          if (!multiplier) return;
          formula = `(${parseDiceExpression(base)})*${multiplier}`;
          skipDiceParsing = true;
        }

        const targetActors = [...(game.user?.targets ?? [])].map((token) => token.actor).filter(Boolean);
        if (!targetActors.length) {
          ui.notifications.warn('Target one or more tokens before applying this resource change.');
          return;
        }

        const resultLines = [];
        const messageRolls = [];
        for (const actor of targetActors) {
          let roll;
          try {
            roll = await new Roll(skipDiceParsing ? formula : parseDiceExpression(formula)).evaluate();
          } catch (error) {
            console.error('Songs & Swords | Inline resource roll failed', error);
            ui.notifications.error(`Could not roll "${formula}". See console (F12) for details.`);
            continue;
          }
          messageRolls.push(roll);

          const resource = actor.system?.resource ?? {};
          const maxResource = Number(resource.max) || 0;
          const currentValue = Number(resource.value) || 0;
          const amount = Math.max(0, Math.floor(roll.total));
          const nextValue = direction === 'loss'
            ? Math.max(0, currentValue - amount)
            : Math.min(maxResource, currentValue + amount);

          await actor.update({ 'system.resource.value': nextValue });

          const resourceLabel = resource.type
            ? `${String(resource.type).charAt(0).toUpperCase()}${String(resource.type).slice(1)}`
            : 'Resource';
          const verb = direction === 'loss' ? 'loses' : 'gains';
          resultLines.push(`<li>${actor.name} ${verb} <strong>${amount}</strong> ${resourceLabel} (${roll.total} rolled) — ${resourceLabel}: ${nextValue} / ${maxResource}</li>`);
        }

        if (!resultLines.length) return;

        await ChatMessage.create({
          content: buildStatusChatCard({
            icon: 'icons/svg/upgrade.svg',
            title: `Resource ${direction === 'loss' ? 'Loss' : 'Gain'} (${formula})`,
            bodyHtml: `<ul>${resultLines.join('')}</ul>`
          }),
          rolls: messageRolls
        });
      });
    });

    html.querySelectorAll('[data-inline-kind="move"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const actorId = event.currentTarget.dataset.inlineActorId;
        const sourceActor = game.actors.get(actorId);
        if (!sourceActor) return;

        const distance = await resolveClickTimeValue(event.currentTarget.dataset.inlineDistance, 'Forced Movement', 1);
        if (!distance) return;

        if (!canvas?.scene) {
          ui.notifications.warn('Open an active scene before applying forced movement.');
          return;
        }

        const targetTokens = [...(game.user?.targets ?? [])];
        if (!targetTokens.length) {
          ui.notifications.warn('Target one or more tokens before applying forced movement.');
          return;
        }

        const resultLines = [];

        for (const targetToken of targetTokens) {
          const targetActor = targetToken.actor;
          const { penalty, forceZero } = targetActor ? calculateConditionMovementOverride(targetActor) : { penalty: 0, forceZero: false };
          const resistance = Math.max(0, Math.floor(Number(targetActor?.system?.forcedMovementResistance) || 0));

          if (forceZero) {
            resultLines.push(`<li>${targetToken.name} did not move (a Condition prevents movement).</li>`);
            continue;
          }

          const reducedSquares = Math.max(0, distance - Math.max(0, Math.floor(penalty)) - resistance);
          if (reducedSquares <= 0) {
            resultLines.push(`<li>${targetToken.name} did not move (movement fully reduced by Conditions).</li>`);
            continue;
          }

          const chosenSquare = await pickForcedMovementSquare(targetToken, reducedSquares);
          if (!chosenSquare) {
            resultLines.push(`<li>${targetToken.name}'s movement was skipped.</li>`);
            continue;
          }

          const newElevation = (Number(targetToken.document.elevation) || 0) + chosenSquare.elevationDelta;
          // The square-picking above stays on this client either way, since the clicking
          // player is the one who needs to see and click the canvas — only this final
          // write is conditional: a player moving a token they don't own has no
          // permission to update its position directly, so it's relayed to the GM.
          if (targetToken.document.isOwner) {
            await targetToken.document.update({ x: chosenSquare.x, y: chosenSquare.y, elevation: newElevation });
          } else {
            await sendD100Relay('applyForcedMovement', {
              sceneId: canvas.scene.id,
              tokenId: targetToken.document.id,
              x: chosenSquare.x,
              y: chosenSquare.y,
              elevation: newElevation
            }, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
          }
          const reducedNote = reducedSquares < distance ? ` (max reduced from ${distance})` : '';
          const elevationNote = chosenSquare.elevationDelta !== 0 ? `, elevation ${chosenSquare.elevationDelta > 0 ? 'raised' : 'lowered'} to ${newElevation}` : '';
          resultLines.push(`<li>${targetToken.name} was moved (up to ${reducedSquares} square${reducedSquares === 1 ? '' : 's'} away${reducedNote}${elevationNote}).</li>`);
        }

        if (!resultLines.length) return;

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: sourceActor }),
          content: buildStatusChatCard({
            icon: 'icons/svg/wingfoot.svg',
            title: 'Forced Movement',
            bodyHtml: `<ul>${resultLines.join('')}</ul>`
          })
        });
      });
    });

    html.querySelectorAll('[data-inline-kind="save"], [data-inline-kind="check"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const kind = event.currentTarget.dataset.inlineKind;
        const key = event.currentTarget.dataset.inlineKey;
        const isAttribute = kind === 'save';
        const keyLabel = isAttribute ? attributeLabels[key] : skillLabels[key];
        if (!keyLabel) return;

        const useOwnStats = event.currentTarget.dataset.inlineTn === 'own';
        let fixedTargetNumber = null;
        if (!useOwnStats) {
          fixedTargetNumber = await resolveClickTimeValue(event.currentTarget.dataset.inlineTn, `${keyLabel} ${isAttribute ? 'Save' : 'Check'}`, 50);
          if (!fixedTargetNumber) return;
        }

        const rollingActors = getRollingActorsForRequest();
        if (!rollingActors.length) {
          ui.notifications.warn('Target a token you own, or assign yourself a character, to roll this.');
          return;
        }

        const songsSwords = await promptSongsSwords(rollingActors[0], `${keyLabel} ${isAttribute ? 'Save' : 'Check'}`);
        if (!songsSwords) return;
        const { songs, swords } = songsSwords;

        const resultLines = [];
        const messageRolls = [];
        for (const actor of rollingActors) {
          let targetNumber = fixedTargetNumber;
          if (useOwnStats) {
            const attributeKey = isAttribute ? key : Object.keys(attributeLabels).reduce((best, candidate) => (
              (Number(actor.system?.attributes?.[candidate]) || 0) > (Number(actor.system?.attributes?.[best]) || 0) ? candidate : best
            ), 'strength');
            const attributeValue = Number(actor.system?.attributes?.[attributeKey]) || 0;
            const skillValue = isAttribute ? 0 : (Number(actor.system?.skills?.[key]) || 0);
            targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + (isAttribute ? 0 : skillValue) + songs - swords));
          } else {
            targetNumber = Math.max(1, Math.min(100, targetNumber + songs - swords));
          }
          const roll = await new Roll('1d100').evaluate();
          messageRolls.push(roll);
          const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
          const succeeded = degreeInfo.type === 'success' || degreeInfo.type === 'critical-success';
          // This loop can post results for several different actors in one message, so
          // the marker itself (rather than a single message-level speaker check, which
          // couldn't tell them apart) is what excludes NPCs/Hazards from earning the
          // party a Fate point for their own critical successes.
          const critMarker = (degreeInfo.type === 'critical-success' && actor.type === 'character')
            ? '<span class="outcome-critical-success" style="display:none"></span>'
            : '';
          resultLines.push(`<li>${actor.name}: ${roll.total} vs TN ${targetNumber} — <strong style="color:${succeeded ? '#4ade80' : '#f87171'}">${degreeInfo.label}</strong>${critMarker}</li>`);
        }

        await ChatMessage.create({
          content: buildStatusChatCard({
            icon: 'icons/svg/shield.svg',
            title: `${keyLabel} ${isAttribute ? 'Save' : 'Check'}${fixedTargetNumber !== null ? ` (TN ${fixedTargetNumber})` : ''} — ${songs} Songs / ${swords} Swords`,
            bodyHtml: `<ul>${resultLines.join('')}</ul>`
          }),
          rolls: messageRolls
        });
      });
    });

    html.querySelectorAll('[data-inline-kind="contest"]').forEach((button) => {
      if (button.dataset.d100Bound) return;
      button.dataset.d100Bound = 'true';
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const key = event.currentTarget.dataset.inlineKey;
        const isAttribute = event.currentTarget.dataset.inlineIsAttribute === 'true';
        const initiatorDegrees = Math.max(0, Math.floor(Number(event.currentTarget.dataset.inlineDegrees) || 0));
        const keyLabel = isAttribute ? attributeLabels[key] : skillLabels[key];
        if (!keyLabel) return;

        const rollingActors = getRollingActorsForRequest();
        if (!rollingActors.length) {
          ui.notifications.warn('Target a token you own, or assign yourself a character, to roll this.');
          return;
        }

        const songsSwords = await promptSongsSwords(rollingActors[0], `Contest: ${keyLabel}`);
        if (!songsSwords) return;
        const { songs, swords } = songsSwords;

        const resultLines = [];
        const messageRolls = [];
        for (const actor of rollingActors) {
          const attributeKey = isAttribute ? key : Object.keys(attributeLabels).reduce((best, candidate) => (
            (Number(actor.system?.attributes?.[candidate]) || 0) > (Number(actor.system?.attributes?.[best]) || 0) ? candidate : best
          ), 'strength');
          const attributeValue = Number(actor.system?.attributes?.[attributeKey]) || 0;
          const skillValue = isAttribute ? 0 : (Number(actor.system?.skills?.[key]) || 0);
          const targetNumber = Math.max(1, Math.min(100, (attributeValue * 10) + (isAttribute ? 0 : skillValue) + songs - swords));
          const roll = await new Roll('1d100').evaluate();
          messageRolls.push(roll);
          const degreeInfo = getDegreeInfo(roll.total, targetNumber, actor);
          const succeeded = degreeInfo.type === 'success' || degreeInfo.type === 'critical-success';
          const won = succeeded && degreeInfo.degrees >= initiatorDegrees;
          // See the Save/Check handler above for why this is per-actor rather than a
          // single message-level speaker check: this loop can post results for several
          // different actors in one message.
          const critMarker = (degreeInfo.type === 'critical-success' && actor.type === 'character')
            ? '<span class="outcome-critical-success" style="display:none"></span>'
            : '';
          resultLines.push(`<li>${actor.name}: ${roll.total} vs TN ${targetNumber} — ${degreeInfo.label} — ${won ? '<strong style="color:#4ade80">Contest Won</strong>' : '<strong style="color:#f87171">Contest Lost</strong>'}${critMarker}</li>`);
        }

        await ChatMessage.create({
          content: buildStatusChatCard({
            icon: 'icons/svg/target.svg',
            title: `Contest: ${keyLabel} (Beat DoS ${initiatorDegrees}) — ${songs} Songs / ${swords} Swords`,
            bodyHtml: `<ul>${resultLines.join('')}</ul>`
          }),
          rolls: messageRolls
        });
      });
    });
  }

  // ---------------------------------------------------------------------
  // Group Save/Check calls: the GM posts a chat card with a Roll button that any player
  // can click to roll a Save/Check for their own assigned character, rather than the GM
  // rolling on their behalf. Each response posts as its own ordinary chat message
  // (flagged with the shared challengeId) instead of trying to live-edit the original
  // card, since a player generally doesn't have permission to edit a message the GM
  // created. A GM-only "Reveal Collective Result" button (hidden from players at render
  // time) tallies every response sharing that challengeId on demand.
  // ---------------------------------------------------------------------
  // A Save rolls against one of the 5 attributes, chosen by the GM up front. A Player
  // Character's Check is a Skill Check instead (a different TN formula — see
  // rollSkillCheck) where the GM picks the Skill, but each player still picks their own
  // Attribute pairing when they roll, exactly as the real sheet's Skill Check dialog
  // works — so a Check call carries a skillKey rather than an attributeKey.
  function buildGroupSaveCallCard({ challengeId, mode, attributeKey, skillKey, subjectLabel, threshold }) {
    const modeLabel = mode === 'check' ? 'Skill Check' : 'Save';
    const keyAttr = mode === 'check' ? `data-skill-key="${skillKey}"` : `data-attribute-key="${attributeKey}"`;
    return `
      <div class="d100-chat-card group-save-call" data-challenge-id="${challengeId}" data-mode="${mode}" ${keyAttr} data-threshold="${threshold}">
        <div class="d100-chat-card-header">
          <img src="icons/svg/d20-grey.svg" alt="${modeLabel}" />
          <div class="d100-chat-card-header-text">
            <span class="d100-chat-card-title">Group ${modeLabel}: ${subjectLabel}</span>
          </div>
        </div>
        <div class="d100-chat-card-body">
          <div class="d100-chat-card-text"><p>The GM has called for a group ${modeLabel}. Click below to roll for your character.</p></div>
          <button type="button" class="group-save-call-roll"><i class="fas fa-dice-d20"></i> Roll ${subjectLabel} ${modeLabel}</button>
          <button type="button" class="group-save-call-reveal"><i class="fas fa-eye"></i> Reveal Result (GM only)</button>
        </div>
      </div>
    `;
  }

  game.d100System.postGroupSaveCall = async ({ mode, attributeKey, skillKey, threshold }) => {
    const isCheck = mode === 'check';
    const subjectLabel = isCheck ? (skillLabels[skillKey] ?? skillKey) : (attributeLabels[attributeKey] ?? attributeKey);
    const challengeId = foundry.utils.randomID();
    await ChatMessage.create({
      content: buildGroupSaveCallCard({ challengeId, mode, attributeKey, skillKey, subjectLabel, threshold }),
      flags: { 'd100-system': { groupSaveCall: { challengeId, mode, attributeKey, skillKey, threshold } } }
    });
  };

  // Shows the individual die values a roll produced, not just its total — this system's
  // custom chat cards supply their own "content" HTML, which replaces Foundry's default
  // roll message template entirely (and with it, the dice tooltip that template would
  // normally include), so a roll's breakdown was otherwise nowhere to be seen without
  // reworking every one of this file's many ChatMessage.create calls individually. Using
  // Foundry's own roll.getTooltip() here instead keeps the visual result identical to
  // core Foundry's own dice display. Hidden by default behind a small hover target
  // (rather than always expanded) to keep each card's footprint compact — the individual
  // values are a detail most people don't need to see on every single card.
  async function appendDiceBreakdown(messageEl, rolls) {
    // The d100 itself (the success/failure roll for Saves, Checks, Contests, etc.) is
    // excluded — its result is already the headline number shown elsewhere in the card
    // (e.g. "47 vs TN 65"), so a breakdown of it adds nothing. Other dice — damage,
    // healing, and so on — are still shown, since those totals aren't self-explanatory
    // the way a plain d100 result already is.
    const validRolls = (rolls ?? []).filter((roll) => roll && !roll.dice?.some((die) => die.faces === 100));
    if (!validRolls.length) return;
    // Skip messages already using Foundry's own default roll template (recognizable by
    // its own .dice-roll wrapper) — those already show a breakdown natively.
    if (messageEl.querySelector('.dice-roll') || messageEl.querySelector('.d100-dice-breakdown')) return;
    const tooltips = await Promise.all(validRolls.map((roll) => roll.getTooltip?.()));
    const validTooltips = tooltips.filter(Boolean);
    if (!validTooltips.length) return;
    // Re-check after the await in case another render pass already added it.
    if (messageEl.querySelector('.d100-dice-breakdown')) return;
    const container = document.createElement('div');
    container.className = 'd100-dice-breakdown';
    container.innerHTML = `<span class="d100-dice-breakdown-toggle"><i class="fas fa-dice"></i> Dice Rolled</span><div class="d100-dice-breakdown-detail">${validTooltips.join('')}</div>`;
    const targetContainer = messageEl.querySelector('.d100-chat-card-body')
      ?? messageEl.querySelector('.d100-chat-card')
      ?? messageEl;
    targetContainer.appendChild(container);
  }

  Hooks.on('renderChatMessageHTML', (message, html) => {
    const el = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : null;
    if (!el) return;

    appendDiceBreakdown(el, message.rolls);

    // Lets a damage/half-damage button's own type be changed after the roll (e.g. for a
    // spell whose description lets the caster choose their damage type at cast time)
    // without needing to edit the item beforehand — updates the sibling button(s)'
    // data-apply-type in place, read fresh by the [data-apply-effect] handler below
    // whenever it's actually clicked.
    el.querySelectorAll('.apply-effect-damage-type-select').forEach((select) => {
      if (select.dataset.d100Bound) return;
      select.dataset.d100Bound = 'true';
      select.addEventListener('change', () => {
        select.closest('.apply-effect-damage-row')
          ?.querySelectorAll('.apply-effect-button')
          .forEach((button) => { button.dataset.applyType = select.value; });
      });
    });

    const callEl = el.querySelector('.group-save-call');
    if (callEl) {
      const revealButton = callEl.querySelector('.group-save-call-reveal');
      if (revealButton && !game.user.isGM) revealButton.remove();

      const rollButton = callEl.querySelector('.group-save-call-roll');
      if (rollButton && !rollButton.dataset.d100Bound) {
        rollButton.dataset.d100Bound = 'true';
        rollButton.addEventListener('click', async () => {
          const { challengeId, mode, attributeKey, skillKey } = callEl.dataset;
          const isCheck = mode === 'check';
          const subjectLabel = isCheck ? (skillLabels[skillKey] ?? skillKey) : (attributeLabels[attributeKey] ?? attributeKey);
          const actor = game.user.character;
          if (!actor) {
            ui.notifications.warn('You have no character assigned. Ask your GM to assign one to your user.');
            return;
          }
          const alreadyResponded = game.messages.some((entry) => {
            const response = entry.flags?.['d100-system']?.groupSaveResponse;
            return response?.challengeId === challengeId && response?.actorId === actor.id;
          });
          if (alreadyResponded) {
            ui.notifications.warn(`${actor.name} has already responded to this call.`);
            return;
          }

          // Songs/Swords a Condition grants are a guaranteed, automatic contribution to
          // the roll (see promptSongsSwords), not just a pre-filled suggestion sitting in
          // the same input the player could unknowingly overwrite — so these fields
          // default to 0 (an additional, voluntary amount on top) rather than the
          // Condition's own value.
          const conditionBonus = calculateConditionOwnRollBonus(actor);
          // A Check lets the player choose their own Attribute pairing (restricted by the
          // called Skill), exactly like the real sheet's Skill Check dialog — a Save has
          // no such choice, since the GM already fixed the Attribute for everyone.
          const attributeChoiceHtml = isCheck
            ? `<div class="form-group">
                 <label>Attribute</label>
                 <select name="attribute">
                   ${game.d100System.getAllowedAttributesForSkill(skillKey)
                     .map((key) => `<option value="${key}">${attributeLabels[key] ?? key}</option>`)
                     .join('')}
                 </select>
               </div>`
            : '';

          const chosen = await new Promise((resolve) => {
            new Dialog({
              title: `${subjectLabel} ${isCheck ? 'Check' : 'Save'}`,
              content: `
                <div class="d100-system">
                  <form>
                    ${attributeChoiceHtml}
                    <div class="form-group">
                      <label>Songs${conditionBonus.songs ? ` (+${conditionBonus.songs} automatic from Conditions)` : ''}</label>
                      <input type="number" name="songs" value="0" min="0" />
                    </div>
                    <div class="form-group">
                      <label>Swords${conditionBonus.swords ? ` (+${conditionBonus.swords} automatic from Conditions)` : ''}</label>
                      <input type="number" name="swords" value="0" min="0" />
                    </div>
                  </form>
                </div>
              `,
              buttons: {
                roll: {
                  label: 'Roll d100',
                  callback: (dialogHtml) => {
                    const root = dialogHtml?.[0] ?? dialogHtml;
                    const form = root?.querySelector ? root.querySelector('form') : root;
                    resolve(new foundry.applications.ux.FormDataExtended(form).object);
                  }
                }
              },
              default: 'roll',
              close: () => resolve(null)
            }, { classes: ['dialog', 'd100-system'] }).render(true);
          });
          if (!chosen) return;

          chosen.songs = conditionBonus.songs + Math.max(0, Number(chosen.songs) || 0);
          chosen.swords = conditionBonus.swords + Math.max(0, Number(chosen.swords) || 0);

          const result = isCheck
            ? await game.d100System.rollSkillCheck(actor.id, {
                skillKey,
                attributeKey: chosen.attribute,
                songs: chosen.songs,
                swords: chosen.swords
              })
            : await game.d100System.rollAttributeCheck(actor.id, {
                attributeKey,
                mode: 'save',
                songs: chosen.songs,
                swords: chosen.swords
              });
          if (!result) return;

          const isSuccess = result.degreeInfo.type === 'success' || result.degreeInfo.type === 'critical-success';
          const contribution = isSuccess ? result.degreeInfo.degrees + 1 : 0;
          const breakdown = isCheck
            ? `TN ${result.targetNumber} (${result.attributeValue}×10 + ${result.skillValue} + ${result.songs} Songs - ${result.swords} Swords)`
            : `TN ${result.targetNumber} (${result.attributeValue}×10 + ${result.songs} Songs - ${result.swords} Swords)`;

          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor }),
            content: buildCheckChatCard({
              actor,
              title: `${subjectLabel} ${isCheck ? 'Check' : 'Save'}`,
              subtitle: isCheck ? (attributeLabels[chosen.attribute] ?? chosen.attribute) : undefined,
              breakdown,
              roll: result.roll,
              degreeInfo: result.degreeInfo,
              extraBodyHtml: `<p>Contribution to Result: <strong>${contribution}</strong></p>`
            }),
            rolls: [result.roll],
            flags: { 'd100-system': { groupSaveResponse: { challengeId, actorId: actor.id, actorName: actor.name, contribution } } }
          });
        });
      }

      const revealBoundButton = callEl.querySelector('.group-save-call-reveal');
      if (revealBoundButton && !revealBoundButton.dataset.d100Bound) {
        revealBoundButton.dataset.d100Bound = 'true';
        revealBoundButton.addEventListener('click', async () => {
          const { challengeId, mode, attributeKey, skillKey } = callEl.dataset;
          const threshold = Number(callEl.dataset.threshold) || 0;
          const subjectLabel = mode === 'check' ? (skillLabels[skillKey] ?? skillKey) : (attributeLabels[attributeKey] ?? attributeKey);
          const responses = game.messages
            .map((entry) => entry.flags?.['d100-system']?.groupSaveResponse)
            .filter((response) => response?.challengeId === challengeId);

          if (!responses.length) {
            ui.notifications.warn('No one has responded to this call yet.');
            return;
          }

          const collectiveTotal = responses.reduce((sum, response) => sum + (Number(response.contribution) || 0), 0);
          const succeeded = collectiveTotal >= threshold;
          const rowsHtml = responses.map((response) => `<li>${response.actorName}: ${response.contribution}</li>`).join('');

          await ChatMessage.create({
            content: buildStatusChatCard({
              icon: succeeded ? 'icons/svg/upgrade.svg' : 'icons/svg/downgrade.svg',
              title: `Group ${mode === 'check' ? 'Check' : 'Save'} Result: ${subjectLabel}`,
              bodyHtml: `
                <ul>${rowsHtml}</ul>
                <p><strong>Collective Degrees of Success: ${collectiveTotal} / ${threshold}</strong></p>
                <p><strong>${succeeded ? 'Collective Success!' : 'Collective Failure'}</strong></p>
              `
            })
          });
        });
      }
    }

    bindInlineEffectButtons(html);
  });

  Hooks.on('hotbarDrop', async (bar, data, slot) => {
    if (data?.type !== 'd100SkillRoll') return;
    const actor = game.actors.get(data.actorId);
    if (!actor) {
      ui.notifications.warn('Actor not found for this skill macro.');
      return false;
    }
    const skillKey = data.skillKey;
    const skillLabel = skillLabels[skillKey] ?? data.skillLabel ?? skillKey;
    const macro = await Macro.create({
      name: `${actor.name}: ${skillLabel}`,
      type: 'script',
      img: actor.img || 'icons/svg/d20-grey.svg',
      command: `game.d100System.rollSkillMacro("${actor.id}", "${skillKey}");`
    });
    await game.user.assignHotbarMacro(macro, slot);
    return false;
  });

  Hooks.on('preCreateScene', (scene, data) => {
    const updates = {};
    const units = data.grid?.units;
    const distance = data.grid?.distance;
    if (!units || units === 'ft') updates['grid.units'] = 'Sq';
    if (!distance || distance === 5) updates['grid.distance'] = 1;
    if (Object.keys(updates).length) scene.updateSource(updates);
  });

  Hooks.on('createItem', async (item) => {
    if (isAutomaticEffectSource(item)) await syncAutomaticItemEffects(item);
  });
  // Saves, Weapon Attacks and Spells dragged onto the macro hotbar (see the matching
  // dragstart handler in D100ActorSheet) become a script macro that opens the actor's
  // sheet and clicks the same button — reusing all the existing roll/dialog logic rather
  // than duplicating it, at the cost of the sheet needing to be open (or briefly opened)
  // for the click to land.
  Hooks.on('hotbarDrop', (bar, data, slot) => {
    if (data?.type !== 'd100-macro-action') return true;

    let selector;
    let img;
    if (data.actionType === 'save') {
      selector = `[data-drag-type="save"][data-attribute="${data.attributeKey}"]`;
      img = 'icons/svg/shield.svg';
    } else if (data.actionType === 'attribute-check') {
      selector = `[data-drag-type="attribute-check"][data-attribute="${data.attributeKey}"]`;
      img = 'icons/svg/upgrade.svg';
    } else if (data.actionType === 'weapon-attack') {
      selector = `.weapon-skill-roll[data-item-id="${data.itemId}"]`;
      img = 'icons/svg/sword.svg';
    } else if (data.actionType === 'spell-cast') {
      selector = `.spell-magic-roll[data-item-id="${data.itemId}"]`;
      img = 'icons/svg/daze.svg';
    } else {
      return true;
    }

    const command = [
      `const actor = await fromUuid("${data.actorUuid}");`,
      'if (!actor) { ui.notifications.warn("Actor not found."); return; }',
      'await actor.sheet.render(true);',
      'setTimeout(() => {',
      `  const el = actor.sheet.element?.[0]?.querySelector('${selector}');`,
      '  if (el) el.click();',
      '  else ui.notifications.warn("Could not find that action on the sheet — it may have changed or been removed.");',
      '}, 200);'
    ].join('\n');

    (async () => {
      let macro = game.macros.find((m) => m.name === data.label && m.command === command);
      if (!macro) {
        macro = await Macro.create({
          name: data.label,
          type: 'script',
          img,
          command,
          flags: { 'd100-system': { macroAction: true } }
        });
      }
      await game.user.assignHotbarMacro(macro, slot);
    })();

    return false;
  });

  Hooks.on('updateItem', async (item) => {
    if (isAutomaticEffectSource(item)) await syncAutomaticItemEffects(item);
    else if (item.type === 'armor') await clearAutomaticItemEffects(item);
    if (item.type === 'race') await dedupeItemEffects(item);
  });
  Hooks.on('deleteItem', async (item) => {
    await clearAutomaticItemEffects(item);
  });
  Hooks.on('createActiveEffect', async (effect, options) => {
    if (options?.d100SkipAutomaticSync) return;
    if (isAutomaticEffectSource(effect.parent)) await syncAutomaticItemEffects(effect.parent);
    if (effect.parent?.type === 'race') await dedupeItemEffects(effect.parent);
  });
  Hooks.on('updateActiveEffect', async (effect, changes, options) => {
    if (options?.d100SkipAutomaticSync) return;
    if (isAutomaticEffectSource(effect.parent)) await syncAutomaticItemEffects(effect.parent);
    if (effect.parent?.type === 'race') await dedupeItemEffects(effect.parent);
  });
  Hooks.on('deleteActiveEffect', async (effect, options) => {
    if (options?.d100SkipAutomaticSync) return;
    if (isAutomaticEffectSource(effect.parent)) await syncAutomaticItemEffects(effect.parent);
    if (effect.parent?.type === 'race') await dedupeItemEffects(effect.parent);

    const sourceEffectId = effect.flags?.['d100-system']?.sourceEffectId;
    if (effect.flags?.['d100-system']?.automaticSource && sourceEffectId && effect.parent?.documentName === 'Actor') {
      const actor = effect.parent;
      const suppressed = new Set(actor.flags?.['d100-system']?.suppressedAutoEffects ?? []);
      if (!suppressed.has(sourceEffectId)) {
        suppressed.add(sourceEffectId);
        await actor.update({ 'flags.d100-system.suppressedAutoEffects': [...suppressed] });
      }
    }
  });

  Hooks.on('updateActor', async (actor, changes) => {
    if (!game.user.isGM) return;

    if (typeof changes.system?.health?.modifier !== 'undefined' || typeof changes.system?.resource?.modifier !== 'undefined') {
      await syncVitalModifierIndicators(actor);
    }

    const newHealthValue = changes.system?.health?.value;
    if (typeof newHealthValue === 'undefined') return;
    if (actor.type !== 'character') return;
    const alreadyDying = getActorActiveConditions(actor).some((entry) => entry.key === 'dying');
    if (Number(newHealthValue) <= 0) {
      if (!alreadyDying) {
        await applyConditionToActor(actor, 'dying', 1);
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildStatusChatCard({
            icon: 'icons/svg/skull.svg',
            title: 'Dying',
            bodyHtml: `<p>Drops to 0 Health and gains the <strong>Dying</strong> condition.</p>`
          })
        });
      }
    } else if (alreadyDying) {
      await removeConditionStacks(actor, 'dying', null);
    }
  });

  async function dedupeItemEffects(item) {
    if (!item) return;
    const seenKeys = new Set();
    const extraIds = [];
    for (const effect of [...(item.effects ?? [])]) {
      const key = String(effect.name ?? '').trim().toLowerCase();
      if (!key) continue;
      if (seenKeys.has(key)) {
        extraIds.push(effect.id);
      } else {
        seenKeys.add(key);
      }
    }
    if (extraIds.length) await item.deleteEmbeddedDocuments('ActiveEffect', extraIds, { d100SkipAutomaticSync: true });
  }

  // Actor size -> token size. system.size is a plain number of grid squares (1 = one
  // square) and sets the actor's default (prototype) token. system.sizeEffectBonus is a
  // sheet-invisible number meant for Active Effects: it's added to the size (+1 = one
  // square larger) and only affects tokens already placed on scenes, which resize
  // immediately when the effect is added, changed or removed. Minimum 0.5.
  const LEGACY_SIZE_SQUARES = { tiny: 0.5, small: 1, medium: 1, large: 2, huge: 3, gargantuan: 4 };
  function getBaseActorSize(actor) {
    const raw = actor?.system?.size;
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) return Math.max(0.5, n);
    return LEGACY_SIZE_SQUARES[String(raw ?? '').toLowerCase()] ?? 1;
  }
  function getEffectiveActorSize(actor) {
    const bonus = Number(actor?.system?.sizeEffectBonus) || 0;
    return Math.max(0.5, getBaseActorSize(actor) + bonus);
  }
  async function syncActorTokenSizes(actor, { updatePrototype = false } = {}) {
    if (!actor) return;
    if (updatePrototype && !actor.isToken) {
      const base = getBaseActorSize(actor);
      const proto = actor.prototypeToken;
      if (proto.width !== base || proto.height !== base) {
        await actor.update({ 'prototypeToken.width': base, 'prototypeToken.height': base });
      }
    }
    const effective = getEffectiveActorSize(actor);
    const tokens = actor.isToken ? [actor.token].filter(Boolean) : (actor.getDependentTokens?.() ?? []);
    for (const tokenDoc of tokens) {
      if (!tokenDoc?.isOwner) continue;
      if (tokenDoc.width !== effective || tokenDoc.height !== effective) {
        await tokenDoc.update({ width: effective, height: effective });
      }
    }
  }
  // Deferred a tick so the actor's derived data (effects applied) is up to date first.
  const scheduleTokenSizeSync = (actor, options) => setTimeout(() => {
    syncActorTokenSizes(actor, options).catch((error) => console.error('Songs & Swords | Token size sync failed', error));
  }, 0);
  Hooks.on('updateActor', (actor, changes, options, userId) => {
    if (userId !== game.user.id) return;
    if (!foundry.utils.hasProperty(changes, 'system.size')) return;
    scheduleTokenSizeSync(actor, { updatePrototype: true });
  });
  Hooks.on('createToken', (tokenDoc, options, userId) => {
    if (userId !== game.user.id || !tokenDoc.actor) return;
    scheduleTokenSizeSync(tokenDoc.actor);
  });
  for (const hookName of ['createActiveEffect', 'updateActiveEffect', 'deleteActiveEffect']) {
    Hooks.on(hookName, (effect, ...rest) => {
      const userId = rest[rest.length - 1];
      const actor = effect.parent;
      if (!(actor instanceof Actor) || userId !== game.user.id) return;
      scheduleTokenSizeSync(actor);
    });
  }

  // Category Traits are stored on the NPC only as a snapshot (uuid + editable name/
  // description), so the source Trait item is never embedded on the actor and Foundry never
  // transfers its Active Effects. This keeps actor-owned copies of the chosen traits'
  // effects in sync: one set per chosen trait, flagged so they can be replaced cleanly.
  const categoryTraitEffectSyncs = new Map();
  async function doSyncCategoryTraitEffects(actor) {
    if (!actor || actor.type !== 'npc') return;
    const choices = actor.system?.categoryTraitChoices ?? {};
    const desired = new Map();
    for (const [bucketKey, choice] of Object.entries(choices)) {
      if (choice?.uuid) desired.set(bucketKey, choice.uuid);
    }
    const existing = [...actor.effects].filter((effect) => effect.flags?.['d100-system']?.categoryTraitUuid);
    const existingKeys = new Set(existing.map((effect) => `${effect.flags['d100-system'].categoryTraitBucket}|${effect.flags['d100-system'].categoryTraitUuid}`));
    const desiredKeys = new Set([...desired].map(([bucket, uuid]) => `${bucket}|${uuid}`));
    const sameKeys = existingKeys.size === desiredKeys.size && [...desiredKeys].every((key) => existingKeys.has(key));
    // Trait with no effects at all leaves nothing to compare, so only skip when something is already in sync.
    if (sameKeys && (existing.length || !desired.size)) return;

    const disabledBySource = new Map(existing.map((effect) => [`${effect.flags['d100-system'].categoryTraitUuid}|${effect.flags['d100-system'].sourceEffectId}`, effect.disabled]));
    const newEffects = [];
    for (const [bucketKey, uuid] of desired) {
      let trait = null;
      try { trait = await fromUuid(uuid); } catch (error) { trait = null; }
      if (!trait) continue;
      for (const effect of getItemEffects(trait)) {
        const data = effect.toObject();
        delete data._id;
        data.transfer = false;
        data.origin = trait.uuid;
        const disabledKey = `${uuid}|${effect.id}`;
        if (disabledBySource.has(disabledKey)) data.disabled = disabledBySource.get(disabledKey);
        data.flags = foundry.utils.mergeObject(data.flags ?? {}, {
          'd100-system': { categoryTraitUuid: uuid, categoryTraitBucket: bucketKey, sourceEffectId: effect.id }
        });
        newEffects.push(data);
      }
    }
    if (existing.length) await actor.deleteEmbeddedDocuments('ActiveEffect', existing.map((effect) => effect.id), { d100SkipAutomaticSync: true });
    if (newEffects.length) await actor.createEmbeddedDocuments('ActiveEffect', newEffects, { d100SkipAutomaticSync: true });
  }
  async function syncCategoryTraitEffects(actor) {
    const key = actor?.uuid;
    if (!key) return;
    const previous = categoryTraitEffectSyncs.get(key) ?? Promise.resolve();
    const next = previous.catch(() => undefined).then(() => doSyncCategoryTraitEffects(actor));
    categoryTraitEffectSyncs.set(key, next);
    try { await next; } finally { if (categoryTraitEffectSyncs.get(key) === next) categoryTraitEffectSyncs.delete(key); }
  }
  game.d100System.syncCategoryTraitEffects = syncCategoryTraitEffects;

  Hooks.on('updateActor', (actor, changes, options, userId) => {
    if (userId !== game.user.id || actor.type !== 'npc') return;
    if (!foundry.utils.hasProperty(changes, 'system.categoryTraitChoices')
      && !foundry.utils.hasProperty(changes, 'system.category')) return;
    syncCategoryTraitEffects(actor).catch((error) => console.error('Songs & Swords | Category trait effect sync failed', error));
  });

  Hooks.once('ready', async () => {
    if (!game.user.isGM) return;
    for (const actor of game.actors) {
      if (actor.type === 'npc') await syncCategoryTraitEffects(actor).catch((error) => console.error('Songs & Swords | Category trait effect sync failed', error));
    }
    for (const actor of game.actors) {
      for (const item of actor.items.filter((entry) => entry.type === 'race')) {
        if (!getItemEffects(item).length && !item.flags?.['d100-system']?.effectRepairAttempted) {
          const sourceRace = game.items.find((entry) => entry.type === 'race' && entry.name === item.name && getItemEffects(entry).length);
          if (sourceRace) await replaceItemEffectsFromSource(item, sourceRace);
          await item.update({ 'flags.d100-system.effectRepairAttempted': true }, { d100SkipAutomaticSync: true });
        }
        await syncAutomaticItemEffects(item);
        await dedupeItemEffects(item);
      }
      await syncVitalModifierIndicators(actor);

      const conditionGroups = new Map();
      for (const effect of getActorConditionEffects(actor)) {
        const key = effect.flags?.['d100-system']?.condition;
        if (!key) continue;
        if (!conditionGroups.has(key)) conditionGroups.set(key, []);
        conditionGroups.get(key).push(effect);
      }
      for (const [, group] of conditionGroups) {
        if (group.length > 1) {
          await actor.deleteEmbeddedDocuments('ActiveEffect', group.slice(1).map((effect) => effect.id));
        }
      }
    }
  });

  Hooks.on('updateToken', async (tokenDocument, changes) => {
    if (typeof changes.x === 'undefined' && typeof changes.y === 'undefined' && typeof changes.width === 'undefined' && typeof changes.height === 'undefined') return;

    const gridSize = tokenDocument.parent.grid.size ?? canvas.grid.size;
    const linkedRegions = tokenDocument.parent.regions.contents.filter((region) => region.flags?.['d100-system']?.radiusTokenId === tokenDocument.id);
    for (const region of linkedRegions) {
      const radiusSquares = Math.max(1, Number(region.flags?.['d100-system']?.radiusSquares) || 1);
      await region.update({ shapes: getRadiusShapes(tokenDocument, radiusSquares, gridSize, changes) });
    }
  });

  // ---------------------------------------------------------------------
  // Combat movement ruler coloring: while dragging a token that's in the active combat,
  // turns the drag-measurement ruler red once (squares already moved this turn) + (squares
  // being dragged right now) would exceed that combatant's total Movement score. Uses
  // Foundry's own supported extension point (CONFIG.Canvas.rulerClass) rather than
  // patching canvas internals directly.
  //
  // Rather than reading a pre-computed "total distance" property (whose exact name isn't
  // reliably knowable without live testing, and guessing it wrong the first time produced
  // no visible effect at all), this computes the current drag distance directly from the
  // ruler's own waypoint/destination coordinates — the raw pixel positions along the drag
  // path — which are far more fundamental, long-standing properties than any single derived
  // "distance" field. A console log fires once per drag so the actual runtime shape of
  // `this` can be inspected directly if this still doesn't produce the expected result,
  // rather than guessing blindly a third time.
  try {
    const BaseRulerClass = CONFIG.Canvas?.rulerClass ?? Ruler;
    class D100Ruler extends BaseRulerClass {
      get color() {
        try {
          const token = this.token;
          const combat = game.combat;
          if (token && combat instanceof D100Combat) {
            const combatant = combat.combatants.find((entry) => entry.tokenId === token.id);
            if (combatant?.actor) {
              const alreadyMoved = Math.max(0, Number(combatant.flags?.['d100-system']?.movedDistance) || 0);
              const gridSize = canvas.grid?.size || 100;

              const waypoints = Array.isArray(this.waypoints) ? this.waypoints : [];
              const destination = this.destination;
              const points = [...waypoints, destination]
                .filter(Boolean)
                .map((point) => ({ x: Number(point.x) || 0, y: Number(point.y) || 0 }));
              let pixelDistance = 0;
              for (let i = 1; i < points.length; i++) {
                const dx = Math.abs(points[i].x - points[i - 1].x);
                const dy = Math.abs(points[i].y - points[i - 1].y);
                pixelDistance += Math.max(dx, dy);
              }
              const currentDragDistance = pixelDistance / gridSize;

              if (!D100Ruler._loggedOnce) {
                D100Ruler._loggedOnce = true;
              }

              const movementLimit = calculateActorTotalMovement(combatant.actor);
              if (alreadyMoved + currentDragDistance > movementLimit) {
                return 0xFF3333;
              }
            }
          }
        } catch (error) {
          console.warn('Songs & Swords | Ruler color override failed, falling back to default', error);
        }
        return super.color;
      }
    }
    CONFIG.Canvas.rulerClass = D100Ruler;
  } catch (error) {
    console.warn('Songs & Swords | Could not install custom movement ruler', error);
  }

  // ---------------------------------------------------------------------
  // Combat movement tracking: accumulates how many grid squares a token has
  // moved since the start of its own turn, comparing that against its total
  // Movement score. Exceeding it flags the combatant "Over Movement" (an
  // ActiveEffect indicator, synced via syncOverMovedIndicator — already
  // wired to reset at the start of each combatant's own turn, and manually
  // resettable from the combat tracker below). A preUpdateToken hook records
  // the position just before a move completes, since by the time updateToken
  // fires the document already reflects the new position and the prior one
  // is otherwise lost.
  //
  // Writing to a Combatant requires GM-level permission, which a player moving
  // their own token generally doesn't have — so distance is computed on every
  // client, but only actually written by the GM's client directly, or relayed
  // to the GM (the same whispered-chat-message mechanism already used for Scar
  // Roll/shop purchases) when the client computing it isn't the GM.
  // ---------------------------------------------------------------------
  const tokenPreMovePositions = new Map();

  async function processTokenMovementTracking({ combatId, combatantId, squaresMoved }) {
    const combat = game.combats?.get(combatId);
    const combatant = combat?.combatants.get(combatantId);
    if (!combatant?.actor) {
      return;
    }
    const previousMoved = Math.max(0, Number(combatant.flags?.['d100-system']?.movedDistance) || 0);
    const newMoved = previousMoved + squaresMoved;
    const movementLimit = calculateActorTotalMovement(combatant.actor);
    const overMoved = newMoved > movementLimit;
    await combatant.update({ 'flags.d100-system.movedDistance': newMoved, 'flags.d100-system.overMoved': overMoved });
    await syncOverMovedIndicator(combatant);
    ui.combat?.render({ force: true });
  }

  Hooks.on('preUpdateToken', (tokenDocument, changes) => {
    if (typeof changes.x === 'undefined' && typeof changes.y === 'undefined') return;
    tokenPreMovePositions.set(tokenDocument.id, { x: tokenDocument.x, y: tokenDocument.y });
  });

  Hooks.on('updateToken', async (tokenDocument, changes) => {
    if (typeof changes.x === 'undefined' && typeof changes.y === 'undefined') return;
    const previousPosition = tokenPreMovePositions.get(tokenDocument.id);
    tokenPreMovePositions.delete(tokenDocument.id);
    if (!previousPosition) {
      return;
    }

    const combat = game.combat;
    if (!combat || !(combat instanceof D100Combat)) {
      return;
    }
    const combatant = combat.combatants.find((entry) => entry.tokenId === tokenDocument.id);
    if (!combatant?.actor) {
      return;
    }

    const gridSize = tokenDocument.parent?.grid?.size ?? canvas.grid?.size ?? 100;
    // Read the new position from the update diff itself rather than tokenDocument.x/.y —
    // diagnostic logging showed those still reflecting the pre-move position at the point
    // this hook read them (dx/dy both computing as 0 despite a real move having happened),
    // so changes.x/changes.y (falling back to the current value on whichever axis didn't
    // change) is the reliable source for the new coordinates here.
    const newX = typeof changes.x !== 'undefined' ? changes.x : tokenDocument.x;
    const newY = typeof changes.y !== 'undefined' ? changes.y : tokenDocument.y;
    const dx = Math.abs((newX ?? 0) - previousPosition.x) / gridSize;
    const dy = Math.abs((newY ?? 0) - previousPosition.y) / gridSize;
    // Standard "5-5-5" diagonal measurement (Chebyshev distance): moving diagonally costs
    // the same as moving orthogonally, matching this system's square-based Movement stat.
    const squaresMoved = Math.max(dx, dy);
    if (squaresMoved <= 0) return;

    const payload = { combatId: combat.id, combatantId: combatant.id, squaresMoved };
    if (game.user.isGM) {
      await processTokenMovementTracking(payload);
    } else {
      await sendD100Relay('trackTokenMovement', payload, ChatMessage.getWhisperRecipients('GM').map((u) => u.id));
    }
  });

  // ---------------------------------------------------------------------
  // Token HUD: a small hover-expandable menu shown above the macro hotbar
  // whenever the controlling player selects their own character's token.
  // Simple value fields (Health/Resource/modifiers, Conditions, Fields of
  // Study) are handled directly; anything with complex dialog logic already
  // living on the actor sheet (Saves, Attacks, Spells, Feature actions,
  // Weapon Technique) is proxied by opening the real sheet and clicking the
  // matching button there, so none of that logic has to be duplicated.
  let currentHudActor = null;

  function hideAppElementImmediately(el) {
    if (!el) return;
    el.style.setProperty('position', 'fixed', 'important');
    el.style.setProperty('left', '-9999px', 'important');
    el.style.setProperty('top', '-9999px', 'important');
    el.style.setProperty('opacity', '0', 'important');
    el.style.setProperty('pointer-events', 'none', 'important');
    el.style.setProperty('width', '1px', 'important');
    el.style.setProperty('height', '1px', 'important');
  }

  // One hidden proxy sheet is reused per actor across HUD actions, rather than a fresh
  // instance every click. A second, simultaneous D100ActorSheet instance for the same
  // actor (created while an earlier one from a prior HUD click was still open, only
  // hidden) is what was producing the reported symptoms: an occasional visible sheet
  // (the hide losing the race against Foundry's own open animation/position restore on
  // whichever instance ended up "active"), and a later HUD click force-closing that
  // now-orphaned instance in a way that could leave Foundry's own render/sheet-tracking
  // state confused for that actor until a refresh. Reusing one instance avoids that
  // conflict entirely: there is never more than one D100ActorSheet open for a given
  // actor at a time, hidden or not.
  const hudProxySheetsByActorId = new Map();

  // Serializes hudProxyClick operations per actor: without this, two HUD actions fired
  // in quick succession for the same actor (a fast double-click, or two buttons clicked
  // before the first finishes) could both pass the "does a rendered sheet already exist"
  // check below before either's own render() had actually resolved, each concluding no
  // usable sheet existed yet and creating a second instance — reintroducing the exact
  // multi-instance conflict the single reused sheet was meant to prevent, just on a
  // timing-dependent, intermittent basis (matching "sometimes" rather than "always").
  // Queuing the whole operation (through its render, hide, and delayed click — not just
  // the sheet creation) per actor.id closes that window entirely.
  const hudProxyOperationQueue = new Map();

  async function hudProxyClick(actor, selector, { selectFirst } = {}) {
    const previousOperation = hudProxyOperationQueue.get(actor.id) ?? Promise.resolve();
    const thisOperation = previousOperation
      .catch(() => {}) // a prior failure shouldn't permanently jam this actor's queue
      .then(() => performHudProxyClick(actor, selector, { selectFirst }));
    hudProxyOperationQueue.set(actor.id, thisOperation);
    return thisOperation;
  }

  async function performHudProxyClick(actor, selector, { selectFirst } = {}) {
    // Uses a throwaway, invisible sheet instance rather than the actor's real (possibly
    // already open, user-visible) sheet — so clicking a HUD button never visibly pops
    // the character sheet open. Any dialog the clicked button opens (attribute choice,
    // empowerment, etc.) is its own separate Application and stays fully visible/usable;
    // only the underlying sheet itself is hidden.
    let tempSheet = hudProxySheetsByActorId.get(actor.id);
    if (!tempSheet || !tempSheet.rendered) {
      // Beyond the render-hook-based hide below, "d100-hud-proxy-sheet" is a CSS class
      // (see system.css) that hides this element unconditionally from the very first
      // paint — since it's part of the classes Foundry applies while constructing the
      // element itself, it can never be visible for even a single frame, regardless of
      // whether the render hook's JS-based hide below wins or loses any timing race.
      tempSheet = new D100ActorSheet(actor, {
        editable: actor.isOwner,
        left: -9999,
        top: -9999,
        classes: [...(D100ActorSheet.defaultOptions?.classes ?? []), 'd100-hud-proxy-sheet']
      });
      hudProxySheetsByActorId.set(actor.id, tempSheet);
      // The hide is applied inside a "render<ClassName>" hook rather than only after await
      // render() resolves — that hook fires synchronously right as the element is inserted
      // into the DOM, before the browser gets a chance to paint the visible, unhidden state
      // or run Foundry's own open animation, avoiding any flash of the sheet. Critically,
      // this stays registered (not removed after the first call) and re-hides on every
      // subsequent render too — some actions (choosing a Weapon Technique option, etc.)
      // call this.render() on the sheet themselves afterward, and that re-render rewrites
      // the element's inline position/size styles, undoing a one-time hide and leaving a
      // real, interactive, now-visible floating window behind that can block other UI
      // interaction until dismissed. It's only unregistered once the temp sheet closes.
      const hookName = `render${tempSheet.constructor.name}`;
      const hookId = Hooks.on(hookName, (app, html) => {
        if (app !== tempSheet) return;
        const el = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : tempSheet.element?.[0];
        hideAppElementImmediately(el);
      });
      Hooks.once(`close${tempSheet.constructor.name}`, (app) => {
        if (app !== tempSheet) return;
        Hooks.off(hookName, hookId);
        if (hudProxySheetsByActorId.get(actor.id) === tempSheet) hudProxySheetsByActorId.delete(actor.id);
      });
    }
    await tempSheet.render(true);
    // Belt-and-suspenders in case anything (including Foundry's own position restore)
    // reset the styles after the hook ran.
    hideAppElementImmediately(tempSheet.element?.[0]);

    // Awaited (rather than a fire-and-forget setTimeout) so this whole operation — and
    // therefore the next queued one for this actor — doesn't proceed until the delayed
    // click has actually happened.
    await new Promise((resolve) => setTimeout(resolve, 200));
    hideAppElementImmediately(tempSheet.element?.[0]);
    const rootEl = tempSheet.element?.[0];
    if (selectFirst) {
      const selectEl = rootEl?.querySelector(selectFirst.selector);
      if (selectEl) selectEl.value = selectFirst.value;
    }
    const target = rootEl?.querySelector(selector);
    if (target && !target.disabled) target.click();
    else ui.notifications.warn('Could not find that action right now — try opening the character sheet.');

    // Gives a little time for any resulting dialog to be opened and interacted with
    // before quietly cleaning up the hidden sheet instance. Reset (rather than stack) this
    // timer on every reused call, so a burst of HUD actions on the same actor doesn't
    // schedule a pile of redundant close() calls — the sheet is still cleaned up a while
    // after whichever action was actually last. The setTimeout itself isn't awaited, but
    // the actual close() it schedules is still routed through the same per-actor queue, so
    // it can't land in the middle of some other in-progress operation for this actor — and
    // it only closes tempSheet if the map still points at this exact instance, in case it
    // was already replaced or closed by something else in the meantime.
    //
    // Deliberately much shorter than the 2 minutes this previously used: a hidden sheet
    // instance left "open" (rendered) for that long is registered the whole time in
    // whatever tracking Foundry uses to associate open Applications with this actor, and
    // is suspected of being the actual cause of the still-occasionally-reported "can't
    // open the character sheet after using the HUD" symptom — if the user's next attempt
    // to open their real sheet happens while this hidden one still counts as "open," it
    // may be getting found/reused instead of a fresh, visible instance being created.
    // Shortening this doesn't yet have a confirmed mechanism behind it (see the diagnostic
    // logging above and below), but meaningfully narrows the window either way.
    if (tempSheet._d100HudProxyCleanupTimer) clearTimeout(tempSheet._d100HudProxyCleanupTimer);
    tempSheet._d100HudProxyCleanupTimer = setTimeout(() => {
      const previousOperation = hudProxyOperationQueue.get(actor.id) ?? Promise.resolve();
      const cleanupOperation = previousOperation.catch(() => {}).then(() => {
        if (hudProxySheetsByActorId.get(actor.id) === tempSheet) {
          return tempSheet.close({ force: true });
        }
      });
      hudProxyOperationQueue.set(actor.id, cleanupOperation);
    }, 15000);
  }

  function buildHudCharacterSection(actor) {
    const isNpc = actor.type === 'npc';
    const attrRows = Object.entries(attributeLabels).map(([key, label]) => {
      const value = Number(actor.system?.attributes?.[key]) || 0;
      const checkButton = isNpc
        ? `<button type="button" class="hud-action" data-proxy-selector='[data-drag-type="attribute-check"][data-attribute="${key}"]'><i class="fas fa-dice-d20"></i> Check: ${value * 10 + value}</button>`
        : '';
      return `<div class="hud-row"><span class="hud-row-label">${label}</span><button type="button" class="hud-action" data-proxy-selector='[data-drag-type="save"][data-attribute="${key}"]'><i class="fas fa-dice-d20"></i> Save: ${value * 10}</button>${checkButton}</div>`;
    }).join('');
    const health = actor.system?.health ?? {};
    const resource = actor.system?.resource ?? {};
    const resourceLabel = resource.type ? `${String(resource.type).charAt(0).toUpperCase()}${String(resource.type).slice(1)}` : 'Resource';
    const defenseTotal = calculateActorTotalDefense(actor);
    const movementTotal = calculateActorTotalMovement(actor);
    const roleLabel = isNpc ? (npcRoleOptions.find((o) => o.value === actor.system?.role)?.label ?? actor.system?.role ?? '—') : null;
    // Category is an embedded Item (type "category"), the same as Profession/Race on a
    // character — actor.system.category is not what actually gets populated/displayed.
    const categoryLabel = isNpc
      ? ([...(actor.items ?? [])]
          .filter((item) => item.type === 'category')
          .sort((a, b) => (Number(b._stats?.modifiedTime ?? 0) - Number(a._stats?.modifiedTime ?? 0)))[0]?.name ?? '—')
      : null;
    const npcInfoHtml = isNpc
      ? `<div class="hud-section-group hud-npc-info">
          <div class="hud-row"><span class="hud-row-label">Role</span><span>${roleLabel}</span></div>
          <div class="hud-row"><span class="hud-row-label">Category</span><span>${categoryLabel}</span></div>
          <div class="hud-row"><span class="hud-row-label" title="Pre-fills Empowerment Uses when casting a spell that has Empowerment dice">Empowerment</span><input class="hud-field" data-path="system.defaultEmpowermentLevel" type="number" min="0" value="${Math.max(0, Number(actor.system?.defaultEmpowermentLevel) || 0)}" /></div>
        </div>`
      : '';
    return `
      <div class="hud-panel-body">
        ${npcInfoHtml}
        <div class="hud-section-group">${attrRows}</div>
        <div class="hud-section-group">
          <div class="hud-row"><span class="hud-row-label">Health</span>
            <input class="hud-field" data-path="system.health.value" type="number" value="${Number(health.value) || 0}" /><span class="hud-max">/ ${Number(health.max) || 0}</span>
            <label class="hud-mod-label">Mod <input class="hud-field hud-mod-field" data-path="system.health.modifier" type="number" value="${Number(health.modifier) || 0}" /></label>
          </div>
          ${isNpc ? '' : `<div class="hud-row"><span class="hud-row-label">${resourceLabel}</span>
            <input class="hud-field" data-path="system.resource.value" type="number" value="${Number(resource.value) || 0}" /><span class="hud-max">/ ${Number(resource.max) || 0}</span>
            <label class="hud-mod-label">Mod <input class="hud-field hud-mod-field" data-path="system.resource.modifier" type="number" value="${Number(resource.modifier) || 0}" /></label>
          </div>`}
          <div class="hud-row"><span class="hud-row-label">Defense</span><span class="hud-total-value">${defenseTotal}</span>
            <label class="hud-mod-label">Mod <input class="hud-field hud-mod-field" data-path="system.defenseModifier" type="number" value="${Number(actor.system?.defenseModifier) || 0}" /></label>
          </div>
          <div class="hud-row"><span class="hud-row-label">Movement</span><span class="hud-total-value">${movementTotal}</span>
            <label class="hud-mod-label">Mod <input class="hud-field hud-mod-field" data-path="system.movementModifier" type="number" value="${Number(actor.system?.movementModifier) || 0}" /></label>
          </div>
        </div>
        ${isNpc ? '' : `<div class="hud-section-group">
          <div class="hud-row"><span class="hud-row-label">Armor</span><button type="button" class="hud-action" data-proxy-selector='.skill-display-roll[data-skill="armor"]'><i class="fas fa-dice-d20"></i> Check: ${Number(actor.system?.skills?.armor) || 0}</button></div>
          <div class="hud-row"><span class="hud-row-label">Evasion</span><button type="button" class="hud-action" data-proxy-selector='.skill-display-roll[data-skill="evasion"]'><i class="fas fa-dice-d20"></i> Check: ${Number(actor.system?.skills?.evasion) || 0}</button></div>
          <div class="hud-row"><span class="hud-row-label">Shields</span><button type="button" class="hud-action" data-proxy-selector='.skill-display-roll[data-skill="shields"]'><i class="fas fa-dice-d20"></i> Check: ${Number(actor.system?.skills?.shields) || 0}</button></div>
        </div>`}
      </div>
    `;
  }

  function buildHudNpcTraitsAuraSection(actor) {
    const npcTraitItems = [...(actor.items ?? [])]
      .filter((item) => item.type === 'trait')
      .map((item) => ({ id: item.id, name: item.name || 'Trait', pointCost: Math.max(0, Math.floor(Number(item.system?.traitPointCost) || 0)) }));
    const traitPointTotal = npcTraitItems.reduce((sum, i) => sum + i.pointCost, 0);
    const level = Math.max(1, Number(actor.system?.level) || 1);
    const traitPointBase = Math.max(0, getLevelProgression(level).traitPoints);
    const traitPointModifier = Math.floor(Number(actor.system?.traitPointModifier) || 0);
    const traitPointMax = Math.max(0, traitPointBase + traitPointModifier);

    const traitRows = npcTraitItems.length
      ? npcTraitItems.map((item) => `
          <div class="hud-feature-row">
            <div class="hud-feature-row-header"><strong>${item.name}</strong><span>${item.pointCost} pt${item.pointCost === 1 ? '' : 's'}</span></div>
            <div class="hud-feature-actions">
              <button type="button" class="hud-action hud-npc-feature-open" data-item-id="${item.id}">Open</button>
              <button type="button" class="hud-action hud-npc-feature-chat hud-npc-trait-detail-target" data-item-id="${item.id}" title="Right-click for full details">Send to Chat</button>
            </div>
          </div>
        `).join('')
      : '<p class="hud-empty-note">No Trait items.</p>';

    const activeCategory = [...(actor.items ?? [])]
      .filter((item) => item.type === 'category')
      .sort((a, b) => (Number(b._stats?.modifiedTime ?? b._source?.updated ?? 0) - Number(a._stats?.modifiedTime ?? a._source?.updated ?? 0)))
      .slice(0, 1)[0];
    const hasCategory = !!(activeCategory || actor.system?.category);
    const categoryTraitChoices = actor.system?.categoryTraitChoices ?? {};
    const categoryTraitBuckets = categoryTraitBucketDefs
      .filter((bucket) => bucket.level <= level)
      .map((bucket) => {
        const available = Array.isArray(activeCategory?.system?.[bucket.field]) ? activeCategory.system[bucket.field] : [];
        const choice = categoryTraitChoices[bucket.key];
        return {
          key: bucket.key,
          label: bucket.label,
          hasOptions: available.length > 0,
          chosen: choice ? { uuid: choice.uuid, name: choice.name || 'Trait' } : null
        };
      })
      .filter((bucket) => bucket.hasOptions);

    let categoryHtml = '<p class="hud-empty-note">No category set.</p>';
    if (hasCategory) {
      categoryHtml = categoryTraitBuckets.length
        ? categoryTraitBuckets.map((bucket) => `
            <div class="hud-feature-row">
              <div class="hud-feature-row-header"><strong>${bucket.label}</strong></div>
              ${bucket.chosen
                ? `<div class="hud-feature-actions">
                    <button type="button" class="hud-action hud-npc-category-trait-open" data-entry-uuid="${bucket.chosen.uuid}">${bucket.chosen.name}</button>
                    <button type="button" class="hud-action hud-npc-category-trait-chat hud-npc-category-trait-detail-target" data-entry-uuid="${bucket.chosen.uuid}" data-bucket-label="${bucket.label}" title="Right-click for full details">Send to Chat</button>
                  </div>`
                : '<p class="hud-empty-note">No choice made yet.</p>'}
            </div>
          `).join('')
        : '<p class="hud-empty-note">No Category Traits unlocked at this level.</p>';
    }

    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Traits (${traitPointTotal} / ${traitPointMax} pts)</h5>
        ${traitRows}
        <h5 class="hud-subheading">Category Traits${activeCategory ? ` (${activeCategory.name})` : ''}</h5>
        ${categoryHtml}
      </div>
    `;
  }

  function buildHudNpcActionsSection(actor) {
    const combatActions = [...(actor.items ?? [])]
      .filter((item) => item.type === 'npcAction' && !item.system?.auraAction)
      .map((item) => {
        const recharge = Math.max(0, Math.floor(Number(item.system?.recharge) || 0));
        const recharging = recharge > 0 && !!item.flags?.['d100-system']?.recharging;
        return { id: item.id, name: item.name || 'NPC Action', recharging };
      });
    const actionRows = combatActions.length
      ? combatActions.map((item) => `
          <div class="hud-feature-row">
            <div class="hud-feature-row-header"><strong>${item.name}</strong>${item.recharging ? '<span>Recharging</span>' : ''}</div>
            <div class="hud-feature-actions">
              <button type="button" class="hud-action" data-proxy-selector='.npc-action-use[data-item-id="${item.id}"]' ${item.recharging ? 'disabled' : ''}><i class="fas fa-dice-d20"></i> Use</button>
              <button type="button" class="hud-action hud-npc-feature-open" data-item-id="${item.id}">Open</button>
              <button type="button" class="hud-action hud-npc-feature-chat hud-npc-action-detail-target" data-item-id="${item.id}" title="Right-click for full details">Send to Chat</button>
            </div>
          </div>
        `).join('')
      : '<p class="hud-empty-note">No Actions.</p>';

    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Actions</h5>
        ${actionRows}
        <h5 class="hud-subheading">Spells</h5>
        ${buildHudSpellsSection(actor).replace(/^<div class="hud-panel-body">|<\/div>$/g, '')}
      </div>
    `;
  }

  function buildHudNpcEquipmentSection(actor) {
    const equippedItems = [...(actor.items ?? [])]
      .filter((item) => ['gear', 'weapon', 'armor'].includes(item.type) && item.system?.equipped !== false);
    if (!equippedItems.length) return '<div class="hud-panel-body"><p class="hud-empty-note">No equipment.</p></div>';

    const rows = equippedItems.map((item) => {
      const broken = isItemBroken(item);
      const weapon = isWeaponItem(item);
      const category = item.type === 'weapon' ? 'weapon' : item.type === 'armor' ? String(item.system?.armorType ?? 'armor').trim() : String(item.system?.category ?? 'misc').trim();
      const tier = Math.max(0, Number(item.system?.tier) || 0);
      const maxBreakPoints = 5 + 5 * tier;
      const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
      const detail = weapon
        ? `${item.system?.damageDice ?? item.system?.damage ?? '1d6'} ${item.system?.damageType ?? 'slashing'}`
        : (category === 'armor' || category === 'shield') ? `Defense ${Number(item.system?.defense) || 0}` : '';
      return `
        <div class="hud-feature-row ${broken ? 'is-broken' : ''}">
          <div class="hud-feature-row-header"><strong>${item.name}</strong><span>${detail}</span></div>
          <div class="hud-row">
            <span class="hud-row-label">Break Points</span>
            <button type="button" class="hud-action hud-break-points-adjust" data-item-id="${item.id}" data-direction="decrease">-1</button>
            <span>${broken ? 'Broken' : `${breakPoints} / ${maxBreakPoints}`}</span>
            <button type="button" class="hud-action hud-break-points-adjust" data-item-id="${item.id}" data-direction="increase">+1</button>
          </div>
          <div class="hud-feature-actions">
            ${weapon ? `<button type="button" class="hud-action hud-weapon-detail-target" data-item-id="${item.id}" data-proxy-selector='.weapon-skill-roll[data-item-id="${item.id}"]' title="Right-click for full details" ${broken ? 'disabled title="Broken"' : ''}><i class="fas fa-dice-d20"></i> Attack</button>` : ''}
            <button type="button" class="hud-action" data-proxy-selector='.item-list-description[data-item-id="${item.id}"]'>Description</button>
          </div>
        </div>
      `;
    }).join('');
    return `<div class="hud-panel-body">${rows}</div>`;
  }

  function buildHudNpcEffectsSection(actor) {
    const conditions = getActorActiveConditions(actor);
    const conditionRows = conditions.length
      ? conditions.map(({ def, stacks, effectId }) => `
          <div class="hud-feature-row">
            <div class="hud-feature-row-header"><strong>${def.label}${def.stackable ? ` (x${stacks})` : ''}</strong></div>
            <div class="hud-feature-actions">
              ${def.stackable ? `<button type="button" class="hud-action hud-condition-add" data-condition-key="${def.key}">+1</button><button type="button" class="hud-action hud-condition-remove" data-condition-key="${def.key}">-1</button>` : ''}
              <button type="button" class="hud-action hud-condition-clear" data-effect-id="${effectId}">Remove</button>
            </div>
          </div>
        `).join('')
      : '<p class="hud-empty-note">No active conditions.</p>';
    return `<div class="hud-panel-body"><h5 class="hud-subheading">Conditions</h5>${conditionRows}</div>`;
  }

  function buildHudSpecializationSection(actor) {
    const specialization = getSpecializationFeatures(actor);
    const featureRow = (f) => `
      <div class="hud-feature-row">
        <div class="hud-feature-row-header"><strong>${f.title || 'Feature'}</strong><span class="hud-feature-level">Lv ${f.level}</span></div>
        <div class="hud-feature-actions">
          ${f.resourceGain ? `<button type="button" class="hud-action" data-proxy-selector='.specialization-feature-resource[data-spec-feature-id="${f.id}"][data-direction="gain"]'>Gain ${f.resourceGain}</button>` : ''}
          ${f.resourceLoss ? `<button type="button" class="hud-action" data-proxy-selector='.specialization-feature-resource[data-spec-feature-id="${f.id}"][data-direction="loss"]'>Lose ${f.resourceLoss}</button>` : ''}
          <button type="button" class="hud-action hud-feature-detail-target" data-spec-feature-id="${f.id}" data-feature-kind="specialization" data-proxy-selector='.specialization-feature-send[data-spec-feature-id="${f.id}"]' title="Right-click for full details">Send to Chat</button>
        </div>
      </div>
    `;
    const featuresHtml = specialization.specializationFeatures.length
      ? specialization.specializationFeatures.map(featureRow).join('')
      : `<p class="hud-empty-note">${specialization.chosenSpecializationName ? 'No specialization features yet.' : 'No Specialization chosen. Pick one on the character sheet.'}</p>`;
    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">${specialization.chosenSpecializationName || 'Specialization'}</h5>
        ${featuresHtml}
      </div>
    `;
  }

  function buildHudProfessionRaceSection(actor) {
    const { professionFeatures, raceFeatures, hasRace } = getProfessionAndRaceFeatures(actor);
    const featureRow = (f, kind) => `
      <div class="hud-feature-row">
        <div class="hud-feature-row-header"><strong>${f.title || 'Feature'}</strong><span class="hud-feature-level">Lv ${f.level}</span></div>
        ${kind === 'race' && f.uses ? `<p class="hud-feature-uses">Used ${f.usedCount} / ${f.uses}</p>` : ''}
        <div class="hud-feature-actions">
          ${kind === 'profession' && f.resourceGain ? `<button type="button" class="hud-action" data-proxy-selector='.profession-feature-resource[data-feature-level="${f.level}"][data-direction="gain"]'>Gain ${f.resourceGain}</button>` : ''}
          ${kind === 'profession' && f.resourceLoss ? `<button type="button" class="hud-action" data-proxy-selector='.profession-feature-resource[data-feature-level="${f.level}"][data-direction="loss"]'>Lose ${f.resourceLoss}</button>` : ''}
          ${kind === 'race' && f.uses ? `<button type="button" class="hud-action" data-proxy-selector='.race-feature-use[data-feature-level="${f.level}"][data-action="use"]'>Use</button><button type="button" class="hud-action" data-proxy-selector='.race-feature-use[data-feature-level="${f.level}"][data-action="undo"]'>Undo</button>` : ''}
          <button type="button" class="hud-action hud-feature-detail-target" data-feature-level="${f.level}" data-feature-kind="${kind}" data-proxy-selector='.${kind === 'profession' ? 'profession-feature-send' : 'race-feature-send'}[data-feature-level="${f.level}"]' title="Right-click for full details">Send to Chat</button>
        </div>
      </div>
    `;
    const professionHtml = professionFeatures.length
      ? professionFeatures.map((f) => featureRow(f, 'profession')).join('')
      : '<p class="hud-empty-note">No profession features yet.</p>';
    const raceHtml = !hasRace
      ? '<p class="hud-empty-note">No race set.</p>'
      : (raceFeatures.length ? raceFeatures.map((f) => featureRow(f, 'race')).join('') : '<p class="hud-empty-note">No race features yet.</p>');
    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Profession</h5>
        ${professionHtml}
        <h5 class="hud-subheading">Race</h5>
        ${raceHtml}
      </div>
    `;
  }

  // Shows only Skills the player has favorited on their real sheet (the same
  // flags.d100-system.favoriteSkills list the Skills tab's star toggle maintains) — the
  // HUD has no room to usefully list every skill, so this surfaces just the ones the
  // player already marked as the ones they reach for most.
  function buildHudSkillsSection(actor) {
    const favoriteSkillKeys = Array.isArray(actor.flags?.['d100-system']?.favoriteSkills)
      ? actor.flags['d100-system'].favoriteSkills
      : [];
    if (!favoriteSkillKeys.length) {
      return '<div class="hud-panel-body"><p class="hud-empty-note">No favorited Skills. Star a Skill on the character sheet\'s Skills tab to show it here.</p></div>';
    }
    const rows = favoriteSkillKeys.map((key) => {
      const label = skillLabels[key] ?? key;
      const value = Number(actor.system?.skills?.[key]) || 0;
      return `<div class="hud-row"><span class="hud-row-label">${label}</span><button type="button" class="hud-action" data-proxy-selector='.skill-display-roll[data-skill="${key}"]'><i class="fas fa-dice-d20"></i> Check: ${value}</button></div>`;
    }).join('');
    return `<div class="hud-panel-body"><div class="hud-section-group">${rows}</div></div>`;
  }

  function buildHudWeaponsSection(actor) {
    const weapons = [...(actor.items ?? [])]
      .filter((item) => isWeaponItem(item) && item.system?.equipped !== false)
      .slice(0, 3);
    const weaponRows = weapons.length
      ? weapons.map((item) => {
          const broken = isItemBroken(item);
          const damage = String(item.system?.damageDice ?? item.system?.damage ?? '1d6').trim() || '1d6';
          const damageType = String(item.system?.damageType ?? 'slashing').trim();
          const range = String(item.system?.range ?? '1').trim() || '1';
          const tier = Math.max(0, Number(item.system?.tier) || 0);
          const maxBreakPoints = 5 + 5 * tier;
          const breakPoints = Number(item.system?.breakPoints ?? 0) || 0;
          return `
            <div class="hud-feature-row ${broken ? 'is-broken' : ''}">
              <div class="hud-feature-row-header"><strong>${item.name}</strong><span>${damage} ${damageType}</span></div>
              <div class="hud-row"><span class="hud-row-label">Range</span><span>${range}</span></div>
              <div class="hud-row">
                <span class="hud-row-label">Break Points</span>
                <button type="button" class="hud-action hud-break-points-adjust" data-item-id="${item.id}" data-direction="decrease">-1</button>
                <span>${broken ? 'Broken' : `${breakPoints} / ${maxBreakPoints}`}</span>
                <button type="button" class="hud-action hud-break-points-adjust" data-item-id="${item.id}" data-direction="increase">+1</button>
              </div>
              <div class="hud-feature-actions">
                <button type="button" class="hud-action hud-weapon-detail-target" data-item-id="${item.id}" data-proxy-selector='.weapon-skill-roll[data-item-id="${item.id}"]' title="Right-click for full details" ${broken ? 'disabled title="Broken"' : ''}><i class="fas fa-dice-d20"></i> Attack</button>
                <button type="button" class="hud-action hud-weapon-detail-target" data-item-id="${item.id}" data-proxy-selector='.weapon-description[data-item-id="${item.id}"]' title="Right-click for full details">Description</button>
              </div>
            </div>
          `;
        }).join('')
      : '<p class="hud-empty-note">No weapons equipped.</p>';

    // These are handled directly (actor.update() + a HUD refresh) rather than via the
    // sheet-proxy mechanism used elsewhere — all five actions here are simple enough not
    // to need a dialog, and doing them directly avoids re-render/positioning quirks that
    // arise from a hidden sheet instance re-rendering itself mid-interaction.
    const { weaponTechniqueItems, activeWeaponTechnique } = getWeaponTechniqueState(actor);
    let techniqueHtml;
    if (activeWeaponTechnique) {
      // Only stages actually reached so far exist in .stages at all (see
      // getWeaponTechniqueState), so locked/future stages are never built or shown —
      // one column per stage reached, kept compact as a table rather than a stacked list.
      const stageColumns = activeWeaponTechnique.stages.map((stage) => {
        const optionsHtml = stage.options.map((option) => `
          <div class="hud-technique-option ${option.chosen ? 'chosen' : ''}">
            <button type="button" class="hud-action hud-technique-choose-option" data-stage-key="${stage.stageKey}" data-option-key="${option.key}" title="${(option.description || '').replace(/"/g, '&quot;')}">${option.name}${option.chosen ? ' ✓' : ''}</button>
          </div>
        `).join('');
        return `
          <td class="hud-technique-stage-col">
            <div class="hud-technique-stage-name">${stage.name}</div>
            ${optionsHtml}
            <div class="hud-feature-actions">
              ${stage.isCurrent && !activeWeaponTechnique.isFinalStage ? `<button type="button" class="hud-action hud-technique-advance">Advance${stage.resourceCostToAdvance ? ` (${stage.resourceCostToAdvance} Res)` : ''}</button>` : ''}
              <button type="button" class="hud-action hud-technique-send-chat" data-stage-key="${stage.stageKey}" title="Right-click for full details">Chat</button>
            </div>
          </td>
        `;
      }).join('');
      techniqueHtml = `
        <div class="hud-feature-row-header"><strong>${activeWeaponTechnique.itemName}</strong><span>${activeWeaponTechnique.skillLabel}</span></div>
        <table class="hud-technique-table"><tr>${stageColumns}</tr></table>
        <button type="button" class="hud-action hud-technique-stop">Stop Concentrating</button>
      `;
    } else if (weaponTechniqueItems.length) {
      techniqueHtml = `
        <div class="hud-row">
          <select class="hud-technique-select">
            ${weaponTechniqueItems.map((t) => `<option value="${t.id}">${t.name}</option>`).join('')}
          </select>
          <button type="button" class="hud-action hud-technique-start">Concentrate</button>
        </div>
      `;
    } else {
      techniqueHtml = '<p class="hud-empty-note">No Weapon Techniques available. Drag one onto the sheet.</p>';
    }

    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Weapon Attacks</h5>
        ${weaponRows}
        <h5 class="hud-subheading">Weapon Technique</h5>
        ${techniqueHtml}
      </div>
    `;
  }

  function buildHudSpellsSection(actor) {
    const spellItems = [...(actor.items ?? [])].filter((item) => {
      const isLegacyMagicItem = item.type === 'gear' && String(item.system?.category ?? '').trim() === 'magic_item';
      return isLegacyMagicItem || item.type === 'spell';
    });
    if (!spellItems.length) return '<div class="hud-panel-body"><p class="hud-empty-note">No spells known.</p></div>';

    const groups = new Map();
    for (const item of spellItems) {
      // Gear magic items carry the template's default weapon skill (Light Weapons), so only a real
      // magic school counts as their school; otherwise they are listed under "Magic Items".
      const isGearMagicItem = item.type === 'gear';
      const rawSchool = String(item.system?.magicSkill ?? '').trim()
        || (isGearMagicItem ? '' : String(item.system?.skill ?? '').trim());
      const skillKey = (isGearMagicItem && !game.d100System.magicSkillKeys.includes(rawSchool))
        ? 'magic_items'
        : (rawSchool || 'unknown');
      if (!groups.has(skillKey)) groups.set(skillKey, []);
      groups.get(skillKey).push(item);
    }

    const schoolsHtml = [...groups.entries()].map(([skillKey, items]) => {
      const schoolLabel = skillKey === 'magic_items' ? 'Magic Items' : (skillLabels[skillKey] ?? 'Unknown School');
      const rows = items.map((item) => {
        const range = String(item.system?.range ?? '').trim() || '—';
        const castingTime = getActionTypeLabel(item.system?.actionType);
        const resourceCost = Math.max(0, Number(item.system?.resourceCost) || 0);
        const empowermentCost = Math.max(0, Number(item.system?.empowermentCost) || 0);
        return `
          <div class="hud-feature-row">
            <div class="hud-feature-row-header"><strong>${item.name}</strong></div>
            <div class="hud-row"><span class="hud-row-label">Range</span><span>${range}</span></div>
            <div class="hud-row"><span class="hud-row-label">Cast Time</span><span>${castingTime}</span></div>
            <div class="hud-row"><span class="hud-row-label">Cost</span><span>${resourceCost} Resource${empowermentCost ? `, ${empowermentCost} Empowerment` : ''}</span></div>
            <div class="hud-feature-actions">
              <button type="button" class="hud-action hud-spell-detail-target" data-item-id="${item.id}" data-proxy-selector='.spell-magic-roll[data-item-id="${item.id}"]' title="Right-click for full details"><i class="fas fa-dice-d20"></i> Cast</button>
              <button type="button" class="hud-action hud-spell-detail-target" data-item-id="${item.id}" data-proxy-selector='.spell-description[data-item-id="${item.id}"]' title="Right-click for full details">Description</button>
              <button type="button" class="hud-action hud-spell-remove" data-item-id="${item.id}" title="Remove this spell">Remove</button>
            </div>
          </div>
        `;
      }).join('');
      return `
        <details class="hud-school-group">
          <summary>${schoolLabel} (${items.length})</summary>
          ${rows}
        </details>
      `;
    }).join('');

    return `<div class="hud-panel-body">${schoolsHtml}</div>`;
  }

  function buildHudEffectsSection(actor) {
    const conditions = getActorActiveConditions(actor);
    const conditionRows = conditions.length
      ? conditions.map(({ def, stacks, effectId }) => `
          <div class="hud-feature-row">
            <div class="hud-feature-row-header"><strong>${def.label}${def.stackable ? ` (x${stacks})` : ''}</strong></div>
            <div class="hud-feature-actions">
              ${def.stackable ? `<button type="button" class="hud-action hud-condition-add" data-condition-key="${def.key}">+1</button><button type="button" class="hud-action hud-condition-remove" data-condition-key="${def.key}">-1</button>` : ''}
              <button type="button" class="hud-action hud-condition-clear" data-effect-id="${effectId}">Remove</button>
            </div>
          </div>
        `).join('')
      : '<p class="hud-empty-note">No active conditions.</p>';

    const attributes = actor.system?.attributes ?? {};
    const fieldOfStudyCount = Math.min(9, Math.max(0, Number(attributes.observation) || 0));
    const fieldsOfStudy = actor.system?.fieldsOfStudy ?? {};
    let fieldsHtml = '<p class="hud-empty-note">Increase Observation to unlock Fields of Study.</p>';
    if (fieldOfStudyCount > 0) {
      fieldsHtml = Array.from({ length: fieldOfStudyCount }, (_, index) => {
        const key = String(index + 1);
        const entry = fieldsOfStudy[key] ?? {};
        const name = String(entry.name ?? '').trim() || `Field ${key}`;
        return `<label class="hud-field-of-study-row"><span>${name}</span><input type="checkbox" class="hud-field-of-study-toggle" data-field-key="${key}" ${entry.trained ? 'checked' : ''} /></label>`;
      }).join('');
    }

    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Conditions</h5>
        ${conditionRows}
        <h5 class="hud-subheading">Fields of Study</h5>
        ${fieldsHtml}
      </div>
    `;
  }

  function buildHudHealingSection(actor) {
    const entries = Array.isArray(actor.system?.healing) ? actor.system.healing : [];
    const rows = entries.map((entry, index) => `
      <div class="hud-healing-row" data-healing-index="${index}" title="Right-click to remove">
        <input class="hud-healing-field hud-healing-healer" data-field="healer" type="text" value="${String(entry?.healer ?? '').replace(/"/g, '&quot;')}" placeholder="Healed By" />
        <input class="hud-healing-field hud-healing-source" data-field="source" type="text" value="${String(entry?.source ?? '').replace(/"/g, '&quot;')}" placeholder="Ability / Spell" />
        <input class="hud-healing-field hud-healing-times" data-field="times" type="number" min="0" value="${Number(entry?.times) || 0}" />
      </div>
    `).join('');
    return `
      <div class="hud-panel-body">
        <h5 class="hud-subheading">Healing Tracker</h5>
        ${rows || '<p class="hud-empty-note">No healing entries recorded.</p>'}
        <button type="button" class="hud-action hud-healing-add">Add Healing Entry</button>
      </div>
    `;
  }

  function showHudDetailDialog({ title, subtitle, fields, description, empowermentDescription }) {
    const fieldsHtml = (fields ?? [])
      .filter(([, value]) => value !== null && value !== undefined && value !== '')
      .map(([label, value]) => `<div class="hud-detail-field"><strong>${label}:</strong> <span>${value}</span></div>`)
      .join('');
    const content = `
      <div class="d100-system hud-detail-dialog">
        ${subtitle ? `<p class="hud-detail-subtitle">${subtitle}</p>` : ''}
        <div class="hud-detail-fields">${fieldsHtml}</div>
        ${description ? `<div class="hud-detail-description"><h4>Description</h4><p>${description}</p></div>` : ''}
        ${empowermentDescription ? `<div class="hud-detail-description"><h4>Empowerment</h4><p>${empowermentDescription}</p></div>` : ''}
      </div>
    `;
    const dialog = new Dialog({
      title,
      content,
      buttons: { close: { label: 'Close' } },
      default: 'close'
    });
    // The description/empowerment text can itself contain [[...]] chat-syntax buttons
    // (rolled via renderChatText above), which normally only get their click handlers
    // bound when rendered inside an actual chat message. Bind them here too so they work
    // directly from this popup. Using the "renderDialog" hook rather than the Dialog
    // constructor's own render option — that option's html/timing behavior wasn't
    // reliably triggering the bind in practice, whereas this hook is the same, already
    // verified-working pattern used elsewhere in this file for a similar case.
    const hookId = Hooks.on('renderDialog', (app, html) => {
      if (app !== dialog) return;
      Hooks.off('renderDialog', hookId);
      const el = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : dialog.element?.[0];
      if (el) bindInlineEffectButtons(el);
    });
    dialog.render(true);
  }

  function removeTokenHud() {
    document.getElementById('d100-token-hud')?.remove();
    currentHudActor = null;
  }

  function renderTokenHud(actor) {
    // Preserve whichever section is currently hovered/open across a rebuild (e.g. when a
    // field change inside the HUD itself triggers a refresh) so it doesn't visibly snap
    // shut out from under the mouse the moment a value is adjusted.
    const openSectionKey = document.querySelector('#d100-token-hud .hud-section.is-open')?.dataset.sectionKey ?? null;
    removeTokenHud();
    currentHudActor = actor;

    const sections = actor.type === 'npc'
      ? [
          { key: 'character', label: actor.name, builder: buildHudCharacterSection },
          { key: 'traits-aura', label: 'Traits', builder: buildHudNpcTraitsAuraSection },
          { key: 'actions', label: 'Actions', builder: buildHudNpcActionsSection },
          { key: 'equipment', label: 'Equipment', builder: buildHudNpcEquipmentSection },
          { key: 'effects', label: 'Effects', builder: buildHudNpcEffectsSection }
        ]
      : [
          { key: 'character', label: actor.name, builder: buildHudCharacterSection },
          { key: 'profession-race', label: 'Profession & Race', builder: buildHudProfessionRaceSection },
          ...(getSpecializationFeatures(actor).showSpecializationPanel ? [{ key: 'specialization', label: 'Specialization', builder: buildHudSpecializationSection }] : []),
          { key: 'skills', label: 'Skills', builder: buildHudSkillsSection },
          { key: 'weapons', label: 'Weapons', builder: buildHudWeaponsSection },
          { key: 'spells', label: 'Spells', builder: buildHudSpellsSection },
          { key: 'effects', label: 'Effects', builder: buildHudEffectsSection },
          { key: 'healing', label: 'Healing Tracker', builder: buildHudHealingSection }
        ];

    const hud = document.createElement('div');
    hud.id = 'd100-token-hud';
    hud.className = 'd100-system d100-token-hud';
    hud.innerHTML = sections.map((section) => `
      <div class="hud-section ${section.key === openSectionKey ? 'is-open' : ''}" data-section-key="${section.key}">
        <div class="hud-section-label">${section.label}</div>
        <div class="hud-section-panel">${section.builder(actor)}</div>
      </div>
    `).join('');
    document.body.appendChild(hud);

    const hotbarEl = document.getElementById('hotbar');
    const rect = hotbarEl?.getBoundingClientRect();
    if (rect) {
      hud.style.left = `${rect.left}px`;
      hud.style.bottom = `${window.innerHeight - rect.top + 10}px`;
    } else {
      hud.style.left = '50%';
      hud.style.bottom = '110px';
      hud.style.transform = 'translateX(-50%)';
    }

    // Open/close each section via JS rather than pure CSS :hover — mouseenter/mouseleave
    // on the whole section (label + panel together) correctly count the panel as "still
    // hovering" even though it's positioned above the label with a small visual gap,
    // which a plain CSS :hover chain can lose track of during the cursor's transit through
    // that gap. A short delay before closing also gives room to move the mouse without it
    // snapping shut mid-transition — but that same delay let a second section open while
    // the first was still winding down its own delay, overlapping the two. Tracking which
    // section is currently open lets entering a new one close the previous immediately,
    // while still keeping the delay for the "leaving the HUD entirely" case.
    let openHudSection = null;
    hud.querySelectorAll('.hud-section').forEach((section) => {
      let closeTimeout = null;
      section.addEventListener('mouseenter', () => {
        if (closeTimeout) {
          clearTimeout(closeTimeout);
          closeTimeout = null;
        }
        if (openHudSection && openHudSection !== section) {
          openHudSection.classList.remove('is-open');
        }
        section.classList.add('is-open');
        openHudSection = section;
      });
      section.addEventListener('mouseleave', () => {
        closeTimeout = setTimeout(() => {
          section.classList.remove('is-open');
          if (openHudSection === section) openHudSection = null;
          closeTimeout = null;
        }, 400);
      });
    });

    // Simple fields update the actor directly.
    hud.querySelectorAll('.hud-field').forEach((input) => {
      input.addEventListener('change', async (event) => {
        const path = event.currentTarget.dataset.path;
        if (!path) return;
        const value = Number(event.currentTarget.value) || 0;
        await actor.update({ [path]: value });
        renderTokenHud(actor);
      });
    });

    // Conditions are handled directly too, since the functions are already standalone.
    hud.querySelectorAll('.hud-condition-add').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        await applyConditionToActor(actor, event.currentTarget.dataset.conditionKey, 1);
        renderTokenHud(actor);
      });
    });
    hud.querySelectorAll('.hud-condition-remove').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        await removeConditionStacks(actor, event.currentTarget.dataset.conditionKey, 1);
        renderTokenHud(actor);
      });
    });
    hud.querySelectorAll('.hud-condition-clear').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const effectId = event.currentTarget.dataset.effectId;
        if (effectId) await actor.deleteEmbeddedDocuments('ActiveEffect', [effectId]);
        renderTokenHud(actor);
      });
    });
    hud.querySelectorAll('.hud-field-of-study-toggle').forEach((input) => {
      input.addEventListener('change', async (event) => {
        const key = event.currentTarget.dataset.fieldKey;
        await actor.update({ [`system.fieldsOfStudy.${key}.trained`]: event.currentTarget.checked });
      });
    });

    // NPC Trait/Aura Action items and Category Traits — handled directly, matching the
    // sheet's own simple open/send-to-chat logic.
    hud.querySelectorAll('.hud-npc-feature-open').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        actor.items.get(event.currentTarget.dataset.itemId)?.sheet?.render(true);
      });
    });
    hud.querySelectorAll('.hud-npc-feature-chat').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const description = String(item.system?.description ?? '').trim();
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildDescriptionChatCard({
            actor,
            title: item.name,
            subtitle: 'Feature',
            bodyHtml: description ? renderChatText(description, actor) : 'No description supplied.'
          })
        });
      });
    });
    hud.querySelectorAll('.hud-npc-category-trait-open').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const uuid = event.currentTarget.dataset.entryUuid;
        if (uuid) fromUuid(uuid).then((traitItem) => traitItem?.sheet?.render(true));
      });
    });
    hud.querySelectorAll('.hud-npc-category-trait-chat').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const uuid = event.currentTarget.dataset.entryUuid;
        if (!uuid) return;
        const choices = actor.system?.categoryTraitChoices ?? {};
        const choice = Object.values(choices).find((entry) => entry?.uuid === uuid);
        if (!choice) return;
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildDescriptionChatCard({
            actor,
            title: choice.name,
            subtitle: 'Category Trait',
            bodyHtml: choice.description ? renderChatText(choice.description, actor) : 'No description supplied.'
          })
        });
      });
    });

    // Everything else (Saves, Attacks, Spells, Feature actions, Weapon Technique) proxies
    // to the real sheet, reusing its existing dialogs and logic rather than duplicating them.
    hud.querySelectorAll('[data-proxy-selector]').forEach((btn) => {
      btn.addEventListener('click', () => {
        let selectFirst;
        // Buttons like "Begin Technique" need a value chosen from a dropdown living
        // elsewhere in the HUD carried over onto the real sheet's own select first.
        if (btn.dataset.proxySelectSourceSelect && btn.dataset.proxySelectTarget) {
          const sourceSelect = hud.querySelector(btn.dataset.proxySelectSourceSelect);
          if (sourceSelect?.value) {
            selectFirst = { selector: btn.dataset.proxySelectTarget, value: sourceSelect.value };
          }
        }
        hudProxyClick(actor, btn.dataset.proxySelector, { selectFirst });
      });
    });

    // Right-click on a Spell/Weapon/Feature/Technique "Cast", "Attack", "Description" or
    // "Send to Chat" button shows a detail popup instead of casting/attacking/posting —
    // a quick way to see everything about it without needing to open the real sheet.
    hud.querySelectorAll('.hud-spell-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        showHudDetailDialog({
          title: item.name,
          subtitle: 'Spell',
          fields: [
            ['Action Type', getActionTypeLabel(item.system?.actionType)],
            ['Range', item.system?.range || '—'],
            ['Resource Cost', Number(item.system?.resourceCost) || 0],
            ['Empowerment Cost', Number(item.system?.empowermentCost) || 0],
            ['Damage / Healing', item.system?.damageHealing || '—'],
            ['Dice String', item.system?.empowermentDice || '—']
          ],
          description: renderChatText(String(item.system?.description ?? ''), actor),
          empowermentDescription: renderChatText(String(item.system?.empowermentDescription ?? ''), actor)
        });
      });
    });
    hud.querySelectorAll('.hud-weapon-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const tier = Math.max(0, Number(item.system?.tier) || 0);
        showHudDetailDialog({
          title: item.name,
          subtitle: 'Weapon',
          fields: [
            ['Damage', item.system?.damageDice ?? item.system?.damage ?? '1d6'],
            ['Damage Type', item.system?.damageType ?? 'slashing'],
            ['Range', item.system?.range ?? '1'],
            ['Tier', tier],
            ['Break Points', `${Number(item.system?.breakPoints ?? 0) || 0} / ${5 + 5 * tier}`]
          ],
          description: renderChatText(String(item.system?.description ?? ''), actor)
        });
      });
    });
    hud.querySelectorAll('.hud-feature-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const kind = event.currentTarget.dataset.featureKind;
        if (kind === 'specialization') {
          const specFeature = getSpecializationFeatures(actor).specializationFeatures
            .find((f) => f.id === event.currentTarget.dataset.specFeatureId);
          if (!specFeature) return;
          showHudDetailDialog({
            title: specFeature.title || 'Feature',
            subtitle: `Specialization Feature · Level ${specFeature.level}`,
            fields: [
              ['Action Type', specFeature.actionTypeLabel],
              ['Resource Gain', specFeature.resourceGain || '—'],
              ['Resource Loss', specFeature.resourceLoss || '—']
            ],
            description: renderChatText(specFeature.text, actor)
          });
          return;
        }
        const level = Number(event.currentTarget.dataset.featureLevel);
        const { professionFeatures, raceFeatures } = getProfessionAndRaceFeatures(actor);
        const feature = (kind === 'profession' ? professionFeatures : raceFeatures).find((f) => f.level === level);
        if (!feature) return;
        showHudDetailDialog({
          title: feature.title || 'Feature',
          subtitle: `${kind === 'profession' ? 'Profession' : 'Race'} Feature · Level ${feature.level}`,
          fields: [
            ['Action Type', feature.actionTypeLabel],
            kind === 'profession' ? ['Resource Gain', feature.resourceGain || '—'] : null,
            kind === 'profession' ? ['Resource Loss', feature.resourceLoss || '—'] : null,
            kind === 'race' ? ['Uses', feature.uses || '—'] : null
          ].filter(Boolean),
          description: renderChatText(feature.text, actor)
        });
      });
    });
    hud.querySelectorAll('.hud-technique-send-chat').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const stageKey = event.currentTarget.dataset.stageKey;
        const state = actor.system?.activeWeaponTechnique ?? {};
        const item = state.itemId ? actor.items.get(state.itemId) : null;
        if (!item || !stageKey) return;
        const stageData = item.system?.stages?.[stageKey] ?? {};
        const optionKey = String((state.chosenOptions ?? {})[stageKey] ?? '');
        const option = stageData.options?.[optionKey];
        if (!option) return;
        showHudDetailDialog({
          title: item.name,
          subtitle: `${stageData.name || `Stage ${stageKey}`} · ${option.name || `Option ${optionKey}`}`,
          fields: [],
          description: renderChatText(option.description, actor)
        });
      });
    });

    // NPC HUD-specific right-click details: Traits, Category Traits, and Actions.
    hud.querySelectorAll('.hud-npc-trait-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const pointCost = Math.max(0, Math.floor(Number(item.system?.traitPointCost) || 0));
        showHudDetailDialog({
          title: item.name,
          subtitle: 'Trait',
          fields: [
            ['Category Trait', 'No'],
            ['Points', pointCost]
          ],
          description: renderChatText(String(item.system?.description ?? ''), actor)
        });
      });
    });
    hud.querySelectorAll('.hud-npc-category-trait-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const uuid = event.currentTarget.dataset.entryUuid;
        const bucketLabel = event.currentTarget.dataset.bucketLabel;
        if (!uuid) return;
        const choices = actor.system?.categoryTraitChoices ?? {};
        const choice = Object.values(choices).find((entry) => entry?.uuid === uuid);
        if (!choice) return;
        showHudDetailDialog({
          title: choice.name,
          subtitle: bucketLabel ? `Category Trait · ${bucketLabel}` : 'Category Trait',
          fields: [
            ['Category Trait', 'Yes']
          ],
          description: choice.description ? renderChatText(choice.description, actor) : 'No description supplied.'
        });
      });
    });
    hud.querySelectorAll('.hud-npc-action-detail-target').forEach((btn) => {
      btn.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const recharge = Math.max(0, Math.floor(Number(item.system?.recharge) || 0));
        showHudDetailDialog({
          title: item.name,
          subtitle: 'NPC Action',
          fields: [
            ['Action Type', getActionTypeLabel(item.system?.actionType)],
            ['Range', item.system?.range || '—'],
            ['Dice', item.system?.dice || '—'],
            ['Effect Type', item.system?.effectType ? String(item.system.effectType).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '—'],
            ['Recharge', recharge ? `${recharge}+` : '—']
          ],
          description: renderChatText(String(item.system?.description ?? ''), actor)
        });
      });
    });

    // Spell removal, handled directly (a real, confirmed deletion — not the old buggy
    // sheet behavior that just cleared the School field and left orphaned spells stuck
    // showing under "Unknown School" here with no way to reach them from the real sheet
    // at all, since its Spell tabs only ever show exact School matches).
    hud.querySelectorAll('.hud-spell-remove').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const confirmed = await Dialog.confirm({
          title: 'Remove Spell',
          content: `<p>Permanently remove <strong>${item.name}</strong> from this character?</p>`,
          defaultYes: false
        });
        if (!confirmed) return;
        await item.delete();
        renderTokenHud(actor);
      });
    });

    // Break Points +/- steppers on Weapons update the item directly.
    hud.querySelectorAll('.hud-break-points-adjust').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const item = actor.items.get(event.currentTarget.dataset.itemId);
        if (!item) return;
        const tier = Math.max(0, Number(item.system?.tier) || 0);
        const maxBreakPoints = 5 + 5 * tier;
        const current = Number(item.system?.breakPoints ?? 0) || 0;
        const delta = event.currentTarget.dataset.direction === 'increase' ? 1 : -1;
        const next = Math.max(0, Math.min(maxBreakPoints, current + delta));
        if (next === current) return;
        await item.update({ 'system.breakPoints': next });
        renderTokenHud(actor);
      });
    });

    // Weapon Technique actions, handled directly (matching the exact logic from the
    // sheet's own handlers) rather than via sheet-proxy.
    hud.querySelector('.hud-technique-start')?.addEventListener('click', async () => {
      const select = hud.querySelector('.hud-technique-select');
      const itemId = select?.value;
      if (!itemId) return;
      const item = actor.items.get(itemId);
      if (!item) return;
      const cost = Math.max(0, Math.floor(Number(item.system?.resourceCostToBegin) || 0));
      const resource = actor.system?.resource ?? {};
      const currentResource = Number(resource.value) || 0;
      if (cost > currentResource) {
        ui.notifications.warn(`Not enough Resource to begin ${item.name} (needs ${cost}, has ${currentResource}).`);
        return;
      }
      const updates = { 'system.activeWeaponTechnique': { itemId, stage: 1, chosenOptions: {} } };
      if (cost > 0) updates['system.resource.value'] = currentResource - cost;
      await actor.update(updates);
      await applyConditionToActor(actor, 'concentration', 1);
      renderTokenHud(actor);
    });
    hud.querySelectorAll('.hud-technique-choose-option').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const stageKey = event.currentTarget.dataset.stageKey;
        const optionKey = event.currentTarget.dataset.optionKey;
        if (!stageKey || !optionKey) return;
        await actor.update({ [`system.activeWeaponTechnique.chosenOptions.${stageKey}`]: optionKey });
        renderTokenHud(actor);
      });
    });
    hud.querySelector('.hud-technique-advance')?.addEventListener('click', async () => {
      const state = actor.system?.activeWeaponTechnique ?? {};
      const item = state.itemId ? actor.items.get(state.itemId) : null;
      if (!item) return;
      const currentStage = Math.min(3, Math.max(1, Number(state.stage) || 1));
      if (currentStage >= 3) return;
      const stageData = item.system?.stages?.[String(currentStage)] ?? {};
      const cost = Math.max(0, Math.floor(Number(stageData.resourceCostToAdvance) || 0));
      const resource = actor.system?.resource ?? {};
      const currentResource = Number(resource.value) || 0;
      if (cost > currentResource) {
        ui.notifications.warn(`Not enough Resource to advance (needs ${cost}, has ${currentResource}).`);
        return;
      }
      const updates = { 'system.activeWeaponTechnique.stage': currentStage + 1 };
      if (cost > 0) updates['system.resource.value'] = currentResource - cost;
      await actor.update(updates);
      renderTokenHud(actor);
    });
    hud.querySelector('.hud-technique-stop')?.addEventListener('click', async () => {
      await actor.update({ 'system.activeWeaponTechnique': { itemId: '', stage: 1, chosenOptions: {} } });
      await removeConditionStacks(actor, 'concentration', null);
      renderTokenHud(actor);
    });
    hud.querySelectorAll('.hud-technique-send-chat').forEach((btn) => {
      btn.addEventListener('click', async (event) => {
        const stageKey = event.currentTarget.dataset.stageKey;
        if (!stageKey) return;
        const state = actor.system?.activeWeaponTechnique ?? {};
        const item = state.itemId ? actor.items.get(state.itemId) : null;
        if (!item) return;
        const stageData = item.system?.stages?.[stageKey] ?? {};
        const optionKey = String((state.chosenOptions ?? {})[stageKey] ?? '');
        const option = stageData.options?.[optionKey];
        if (!option) return;
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: buildDescriptionChatCard({
            actor,
            title: item.name,
            subtitle: `${stageData.name || `Stage ${stageKey}`} · ${option.name || `Option ${optionKey}`}`,
            bodyHtml: renderChatText(option.description, actor)
          })
        });
      });
    });

    // Healing Tracker, handled directly — a straight reflection of the sheet's own
    // Healing tab entries and logic.
    hud.querySelector('.hud-healing-add')?.addEventListener('click', async () => {
      const entries = Array.isArray(actor.system?.healing) ? [...actor.system.healing] : [];
      entries.push({ healer: '', source: '', times: 0 });
      await actor.update({ 'system.healing': entries });
      renderTokenHud(actor);
    });
    hud.querySelectorAll('.hud-healing-row').forEach((row) => {
      row.addEventListener('contextmenu', async (event) => {
        event.preventDefault();
        const index = Number(event.currentTarget.dataset.healingIndex) || 0;
        const entries = Array.isArray(actor.system?.healing) ? [...actor.system.healing] : [];
        entries.splice(index, 1);
        await actor.update({ 'system.healing': entries });
        renderTokenHud(actor);
      });
    });
    hud.querySelectorAll('.hud-healing-field').forEach((input) => {
      input.addEventListener('change', async (event) => {
        const row = event.currentTarget.closest('.hud-healing-row');
        if (!row) return;
        const index = Number(row.dataset.healingIndex) || 0;
        const entries = Array.isArray(actor.system?.healing) ? [...actor.system.healing] : [];
        const current = entries[index] ?? { healer: '', source: '', times: 0 };
        const field = event.currentTarget.dataset.field;
        current[field] = field === 'times' ? Math.max(0, Number(event.currentTarget.value) || 0) : event.currentTarget.value;
        entries[index] = current;
        await actor.update({ 'system.healing': entries });
        renderTokenHud(actor);
      });
    });
  }

  Hooks.on('controlToken', (token, controlled) => {
    if (!controlled) {
      if (currentHudActor && token.actor?.id === currentHudActor.id) removeTokenHud();
      return;
    }
    const actor = token.actor;
    if (!actor || !['character', 'npc'].includes(actor.type) || !actor.isOwner) {
      removeTokenHud();
      return;
    }
    renderTokenHud(actor);
  });

  Hooks.on('updateActor', (actor) => {
    if (currentHudActor && actor.id === currentHudActor.id) renderTokenHud(actor);
  });
  Hooks.on('createActiveEffect', (effect) => {
    if (currentHudActor && effect.parent?.id === currentHudActor.id) renderTokenHud(currentHudActor);
  });
  Hooks.on('deleteActiveEffect', (effect) => {
    if (currentHudActor && effect.parent?.id === currentHudActor.id) renderTokenHud(currentHudActor);
  });
  // Adding, editing, or removing an embedded item (a spell, weapon, feature, etc.) fires
  // these instead of updateActor, since the actor's own document data doesn't change —
  // only its items collection does. The HUD wasn't listening for any of these at all, so
  // e.g. deleting a spell never refreshed it, leaving the spell showing until the next
  // unrelated re-render happened to catch it up.
  // Deferred by a tick rather than rendering synchronously inside the hook callback, in
  // case the items collection on the actor hasn't fully settled the change yet at the
  // exact moment the hook fires — re-rendering immediately could otherwise still see the
  // pre-change state and appear to do nothing.
  const refreshHudForItem = (item) => {
    if (!currentHudActor || item.parent?.id !== currentHudActor.id) return;
    setTimeout(() => {
      if (currentHudActor) renderTokenHud(currentHudActor);
    }, 0);
  };
  Hooks.on('createItem', refreshHudForItem);
  Hooks.on('updateItem', refreshHudForItem);
  Hooks.on('deleteItem', refreshHudForItem);
  Hooks.on('canvasReady', () => removeTokenHud());
});

Hooks.once('ready', () => {
  console.log('Songs & Swords | Ready.');
  game.d100System.renderFateTracker();
  game.d100System.renderTrackersPanel();

  Hooks.on('updateSetting', (setting) => {
    if (setting.key === 'd100-system.fate') {
      game.d100System.renderFateTracker();
    }
    if (setting.key === 'd100-system.trackers') {
      game.d100System.renderTrackersPanel();
    }
  });

  Hooks.on('canvasReady', () => {
    game.d100System.renderTrackersPanel();
  });
});
