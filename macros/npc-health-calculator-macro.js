/**
 * Songs & Swords — NPC Builder Toolkit
 *
 * A tabbed GM tool covering:
 *   Health    — H = (A - D) x T, from the health-budgeting guide
 *   Damage    — Major Action damage formula by Role and Level Bracket
 *   Recharge  — turns a Major Action's dice into a Rechargable Action's dice formula
 *   Reference — Condition Ranks by Level and Degrees of Success, plus the guidance notes
 *               for damage on other Action types and applying Conditions
 *
 * All tables below are the single source of truth for both the pre-filled suggestions
 * and the read-only reference display, so the two can never drift out of sync.
 */

const bracketOptions = ['1-4', '5-8', '9-12', '13-16', '17-20'];

const roleLabels = {
  assassin: 'Assassin',
  brute: 'Brute',
  caster: 'Caster',
  controller: 'Controller',
  commander: 'Commander',
  soldier: 'Soldier'
};

// --- Health tab data ---
const maxDefenseByRoleAndBracket = {
  assassin: { '1-4': 1, '5-8': 4, '9-12': 7, '13-16': 10, '17-20': 13 },
  brute: { '1-4': 6, '5-8': 9, '9-12': 12, '13-16': 15, '17-20': 18 },
  caster: { '1-4': 2, '5-8': 5, '9-12': 8, '13-16': 11, '17-20': 14 },
  controller: { '1-4': 3, '5-8': 6, '9-12': 9, '13-16': 12, '17-20': 15 },
  commander: { '1-4': 5, '5-8': 8, '9-12': 11, '13-16': 14, '17-20': 17 },
  soldier: { '1-4': 4, '5-8': 7, '9-12': 10, '13-16': 13, '17-20': 16 }
};
const expectedHitsToKillByRole = {
  assassin: 2,
  caster: 3,
  controller: 4,
  commander: 5,
  soldier: 5,
  brute: 6
};

// --- Damage tab data --- baselineOffset is added to "Highest Defense" (0 = "Highest
// Defense" with no reduction, as shown for Brute/Soldier at 17-20).
const majorActionDamageByRoleAndBracket = {
  assassin: {
    '1-4': { baselineOffset: -3, dice: '1d8' },
    '5-8': { baselineOffset: -3, dice: '2d8' },
    '9-12': { baselineOffset: -2, dice: '3d8' },
    '13-16': { baselineOffset: -2, dice: '4d8' },
    '17-20': { baselineOffset: -1, dice: '5d8' }
  },
  brute: {
    '1-4': { baselineOffset: -3, dice: '1d12' },
    '5-8': { baselineOffset: -3, dice: '2d12' },
    '9-12': { baselineOffset: -2, dice: '3d12' },
    '13-16': { baselineOffset: -1, dice: '4d12' },
    '17-20': { baselineOffset: 0, dice: '5d12' }
  },
  caster: {
    '1-4': { baselineOffset: -5, dice: '1d10' },
    '5-8': { baselineOffset: -4, dice: '2d10' },
    '9-12': { baselineOffset: -3, dice: '3d10' },
    '13-16': { baselineOffset: -2, dice: '4d10' },
    '17-20': { baselineOffset: -1, dice: '5d10' }
  },
  controller: {
    '1-4': { baselineOffset: -3, dice: '1d4' },
    '5-8': { baselineOffset: -3, dice: '2d4' },
    '9-12': { baselineOffset: -2, dice: '3d4' },
    '13-16': { baselineOffset: -2, dice: '4d4' },
    '17-20': { baselineOffset: -1, dice: '5d4' }
  },
  commander: {
    '1-4': { baselineOffset: -3, dice: '1d8' },
    '5-8': { baselineOffset: -3, dice: '2d8' },
    '9-12': { baselineOffset: -2, dice: '3d8' },
    '13-16': { baselineOffset: -2, dice: '4d8' },
    '17-20': { baselineOffset: -1, dice: '5d8' }
  },
  soldier: {
    '1-4': { baselineOffset: -2, dice: '1d6' },
    '5-8': { baselineOffset: -2, dice: '2d6' },
    '9-12': { baselineOffset: -2, dice: '3d6' },
    '13-16': { baselineOffset: -1, dice: '4d6' },
    '17-20': { baselineOffset: 0, dice: '5d6' }
  }
};

// --- Recharge tab data --- Formula (2xN±k)dV, per the Recharge Rate.
const rechargeOffsetByTurns = { 2: -1, 3: 0, 4: 2, 5: 4 };

// --- Reference tab data --- Condition Ranks by Level Range and Degrees of Success.
// null = "NA" in the source table (that many DoS isn't reachable at that level range).
const conditionRankColumns = [3, 4, 5, 6, 7, 8, 9];
const conditionRanksByBracket = {
  '1-4': { 3: 1, 4: 2, 5: 3, 6: null, 7: null, 8: null, 9: null },
  '5-8': { 3: 2, 4: 3, 5: 4, 6: 5, 7: null, 8: null, 9: null },
  '9-12': { 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: null, 9: null },
  '13-16': { 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: null },
  '17-20': { 3: 5, 4: 6, 5: 7, 6: 8, 7: 9, 8: 10, 9: 11 }
};

const roleOptionsHtml = Object.entries(roleLabels)
  .map(([value, label]) => `<option value="${value}">${label}</option>`)
  .join('');
const bracketOptionsHtml = bracketOptions
  .map((bracket) => `<option value="${bracket}">Level ${bracket}</option>`)
  .join('');

// Renders each reference table straight from the data objects the calculators
// themselves use, so the read-only display can never drift out of sync with the
// values actually being applied.
const maxDefenseTableHtml = `
  <table class="health-calc-ref-table">
    <thead><tr><th>Role</th>${bracketOptions.map((bracket) => `<th>Level ${bracket}<br />Max Def</th>`).join('')}</tr></thead>
    <tbody>
      ${Object.entries(roleLabels).map(([role, label]) => `
        <tr>
          <td>${label}</td>
          ${bracketOptions.map((bracket) => `<td>${maxDefenseByRoleAndBracket[role][bracket]}</td>`).join('')}
        </tr>
      `).join('')}
    </tbody>
  </table>
`;
const expectedHitsTableHtml = `
  <table class="health-calc-ref-table">
    <thead><tr><th>Role</th><th>Expected Hits to Kill</th></tr></thead>
    <tbody>
      ${Object.entries(roleLabels).map(([role, label]) => `<tr><td>${label}</td><td>${expectedHitsToKillByRole[role]}</td></tr>`).join('')}
    </tbody>
  </table>
`;
const majorActionDamageTableHtml = (role) => `
  <table class="health-calc-ref-table">
    <thead><tr><th>Level Range</th><th>Baseline</th><th>Dice Variable</th></tr></thead>
    <tbody>
      ${bracketOptions.map((bracket) => {
        const entry = majorActionDamageByRoleAndBracket[role][bracket];
        const baselineLabel = entry.baselineOffset === 0 ? 'Highest Defense' : `Highest Defense ${entry.baselineOffset}`;
        return `<tr><td>${bracket}</td><td>${baselineLabel}</td><td>${entry.dice}</td></tr>`;
      }).join('')}
    </tbody>
  </table>
`;
const conditionRanksTableHtml = `
  <table class="health-calc-ref-table">
    <thead><tr><th>Level Range</th>${conditionRankColumns.map((dos) => `<th>${dos} DoS</th>`).join('')}</tr></thead>
    <tbody>
      ${bracketOptions.map((bracket) => `
        <tr>
          <td>${bracket === '1-4' ? '1 to 4' : bracket === '5-8' ? '5 to 8' : bracket === '9-12' ? '9 to 12' : bracket === '13-16' ? '13 to 16' : '17 to 20'}</td>
          ${conditionRankColumns.map((dos) => `<td>${conditionRanksByBracket[bracket][dos] ?? 'NA'}</td>`).join('')}
        </tr>
      `).join('')}
    </tbody>
  </table>
`;

const content = `
  <form class="d100-system health-calc-dialog">
    <nav class="health-calc-tab-nav">
      <a data-tab="health" class="active">Health</a>
      <a data-tab="damage">Damage</a>
      <a data-tab="recharge">Recharge</a>
      <a data-tab="reference">Reference</a>
    </nav>

    <section class="health-calc-tab" data-tab-content="health">
      <div class="form-group">
        <label>Role</label>
        <select name="healthRole">${roleOptionsHtml}</select>
      </div>
      <div class="form-group">
        <label>Level Bracket</label>
        <select name="healthBracket">${bracketOptionsHtml}</select>
      </div>
      <p class="health-calc-hint">Role and Level Bracket suggest a starting Defense and Turns-to-kill below — both stay fully editable.</p>
      <div class="form-group">
        <label title="The party's minimum average damage per hit">Party Min. Avg. Damage (A)</label>
        <input type="number" name="partyDamage" value="6" min="0" step="1" />
      </div>
      <div class="form-group">
        <label title="The creature's Defense">Defense (D)</label>
        <input type="number" name="defense" value="${maxDefenseByRoleAndBracket.assassin['1-4']}" min="0" step="1" />
      </div>
      <div class="form-group">
        <label title="How many hits it should take to kill this creature">Turns to Kill (T)</label>
        <input type="number" name="turns" value="${expectedHitsToKillByRole.assassin}" min="1" step="1" />
      </div>
      <div class="health-calc-result">
        <strong>Suggested Health:</strong> <span class="health-calc-value">—</span>
      </div>
      <p class="health-calc-footnote">These tables are a rough guide, not a strict rule — adjust Defense and Turns to fit the encounter.</p>
    </section>

    <section class="health-calc-tab" data-tab-content="damage" style="display:none;">
      <div class="form-group">
        <label>Role</label>
        <select name="damageRole">${roleOptionsHtml}</select>
      </div>
      <div class="form-group">
        <label>Level Bracket</label>
        <select name="damageBracket">${bracketOptionsHtml}</select>
      </div>
      <div class="form-group">
        <label title="The party's highest Defense value">Highest Defense</label>
        <input type="number" name="highestDefense" value="10" min="0" step="1" />
      </div>
      <div class="health-calc-result">
        <strong>Major Action Damage:</strong> <span class="damage-calc-value">—</span>
      </div>
      <p class="health-calc-footnote">Baseline = Highest Defense adjusted by the Role/Level offset; added flat to the Dice Variable roll.</p>
    </section>

    <section class="health-calc-tab" data-tab-content="recharge" style="display:none;">
      <p class="health-calc-hint">N and V default to this creature's Major Action dice (set on the Damage tab) — both stay editable.</p>
      <div class="form-group">
        <label title="Number of Dice from the Major Action Table">N (Number of Dice)</label>
        <input type="number" name="rechargeN" value="1" min="1" step="1" />
      </div>
      <div class="form-group">
        <label title="Value of Dice from the Major Action Table">V (Dice Value)</label>
        <input type="number" name="rechargeV" value="8" min="1" step="1" />
      </div>
      <div class="form-group">
        <label>Recharge Rate</label>
        <select name="rechargeTurns">
          <option value="2">2 Turns</option>
          <option value="3" selected>3 Turns</option>
          <option value="4">4 Turns</option>
          <option value="5">5 Turns</option>
        </select>
      </div>
      <div class="health-calc-result">
        <strong>Rechargable Action Damage:</strong> <span class="recharge-calc-value">—</span>
      </div>
    </section>

    <section class="health-calc-tab" data-tab-content="reference" style="display:none;">
      <details class="health-calc-reference" open>
        <summary>Health Tables</summary>
        <p class="health-calc-ref-label">Max Defense by Role and Level Bracket</p>
        ${maxDefenseTableHtml}
        <p class="health-calc-ref-label">Expected Hits to Kill by Role</p>
        ${expectedHitsTableHtml}
        <p class="health-calc-ref-note"><strong>These tables are a rough guide and not to be considered stringent law that needs to be followed.</strong> The amount of Health a creature should have is proportional to the Defense of the creature, the minimum average damage of the party, and the maximum number of hits it should take to kill.</p>
      </details>
      <details class="health-calc-reference">
        <summary>Major Action Damage per Role &amp; Level</summary>
        <div class="health-calc-role-picker">
          <label>Role</label>
          <select class="reference-damage-role">${roleOptionsHtml}</select>
        </div>
        <div class="reference-damage-table-holder">${majorActionDamageTableHtml('assassin')}</div>
      </details>
      <details class="health-calc-reference">
        <summary>Rechargable Action Damage</summary>
        <table class="health-calc-ref-table">
          <thead><tr><th>Recharge Rate</th><th>Dice Formula</th></tr></thead>
          <tbody>
            <tr><td>2 Turns</td><td>(2×N−1)dV</td></tr>
            <tr><td>3 Turns</td><td>(2×N)dV</td></tr>
            <tr><td>4 Turns</td><td>(2×N+2)dV</td></tr>
            <tr><td>5 Turns</td><td>(2×N+4)dV</td></tr>
          </tbody>
        </table>
        <p class="health-calc-ref-note">N = Number of Dice from Major Action Table. V = Value of Dice from Major Action Table.<br />
        <strong>Example:</strong> A level 20 Brute has a Rechargable Action that deals damage and recharges after 3 Turns. N = 5, V = 12. Our formula (2×N)dV then becomes (2×5)d12, which is the same as 10d12. If this Rechargable action recharged on 2 Turns it would be 9d12, and if it recharged on 4 Turns it would be 12d12.</p>
      </details>
      <details class="health-calc-reference">
        <summary>Damage for Other Action Types</summary>
        <p class="health-calc-ref-note">There are no hard rules on what the damage formula of a creature's Quick Actions and Reactions should be. However, for each additional Action Type a creature has, consider reducing either the amount of dice or the dice value used for that action's damage calculation. If you cannot reduce the number of dice or dice value in this way, consider applying Conditions or forcing movement instead of dealing damage with Quick Actions and Reactions.</p>
      </details>
      <details class="health-calc-reference">
        <summary>Applying Conditions Through Actions</summary>
        <p class="health-calc-ref-note">Conditions are a great way to add variation to an Encounter and give Players more to respond to. Some Conditions have Ranks that amplify their effects when applied multiple times — be careful applying many Ranks through a creature's actions, as Conditions that deal damage surpass Defenses, making them particularly deadly when untreated. It's typically a good idea to force Player Characters to make Saves against the application of Conditions; if you want the application to be likely, consider making the saves with <strong>Swords</strong> on increased Degrees of Success.</p>
        <p class="health-calc-ref-label">Number of Condition Ranks by Level and Degrees of Success, from Creature Actions</p>
        ${conditionRanksTableHtml}
      </details>
    </section>
  </form>
  <style>
    .health-calc-dialog .form-group { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; }
    .health-calc-dialog .form-group label { flex: 1 1 auto; }
    .health-calc-dialog .form-group select,
    .health-calc-dialog .form-group input { flex: 0 0 140px; }
    .health-calc-hint, .health-calc-footnote { font-size: 0.8rem; font-style: italic; color: #94a3b8; margin: 0.25rem 0 0.75rem; }
    .health-calc-tab-nav { display: flex; gap: 0.35rem; border-bottom: 1px solid #4b5563; padding-bottom: 0.4rem; margin-bottom: 0.6rem; }
    .health-calc-tab-nav a { flex: 1 1 0; text-align: center; padding: 0.3rem 0.4rem; border: 1px solid #4b5563; border-radius: 4px; background: rgba(148, 163, 184, 0.12); color: #e2e8f0; cursor: pointer; text-decoration: none; font-weight: 700; font-size: 0.85rem; }
    .health-calc-tab-nav a.active { background: rgba(196, 181, 253, 0.28); border-color: #c4b5fd; color: #f8fafc; }
    .health-calc-role-picker { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; }
    .health-calc-role-picker select { flex: 0 0 140px; }
    .health-calc-reference { margin-bottom: 0.6rem; border: 1px solid #4b5563; border-radius: 4px; padding: 0.4rem 0.6rem; }
    .health-calc-reference summary { cursor: pointer; font-weight: 700; color: #cbd5e1; }
    .health-calc-ref-label { margin: 0.6rem 0 0.25rem; font-weight: 700; font-size: 0.8rem; color: #cbd5e1; }
    .health-calc-ref-note { font-size: 0.78rem; color: #94a3b8; margin-top: 0.6rem; }
    .health-calc-ref-table { width: 100%; border-collapse: collapse; font-size: 0.75rem; margin-bottom: 0.4rem; }
    .health-calc-ref-table th, .health-calc-ref-table td { border: 1px solid #4b5563; padding: 0.2rem 0.35rem; text-align: center; }
    .health-calc-ref-table th { background: rgba(129, 140, 248, 0.18); color: #dbeafe; }
    .health-calc-ref-table td:first-child { text-align: left; font-weight: 700; }
    .health-calc-result { margin-top: 0.75rem; padding: 0.5rem; border: 1px solid #818cf8; border-radius: 4px; background: rgba(67, 56, 202, 0.15); text-align: center; font-size: 1.1rem; }
    .health-calc-value, .damage-calc-value, .recharge-calc-value { font-weight: 700; color: #a5b4fc; }
  </style>
`;

// No footer buttons at all — every tab's result (Health, Damage, and now Recharge) is
// visible live inside the dialog as values are entered, so there's nothing left to
// "post" or confirm; the window's own close control is all that's needed.
//
// Binding is done via Hooks.on('renderDialog', ...) rather than the constructor's own
// "render" option, matching this system's established, proven pattern for dialog content
// (see showHudDetailDialog in system.js) rather than the option that produced unreliable
// results here.
const dialog = new Dialog({
  title: 'NPC Builder Toolkit',
  content,
  buttons: {}
});

const renderHookId = Hooks.on('renderDialog', (app, html) => {
  if (app !== dialog) return;
  Hooks.off('renderDialog', renderHookId);

  const root = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : dialog.element?.[0];

  // --- Tabs ---
  root.querySelectorAll('.health-calc-tab-nav a').forEach((tabLink) => {
    tabLink.addEventListener('click', (event) => {
      event.preventDefault();
      root.querySelectorAll('.health-calc-tab-nav a').forEach((link) => link.classList.remove('active'));
      root.querySelectorAll('.health-calc-tab').forEach((panel) => { panel.style.display = 'none'; });
      tabLink.classList.add('active');
      root.querySelector(`[data-tab-content="${tabLink.dataset.tab}"]`).style.display = '';
    });
  });

  // --- Health tab ---
  const healthRoleSelect = root.querySelector('[name="healthRole"]');
  const healthBracketSelect = root.querySelector('[name="healthBracket"]');
  const partyDamageInput = root.querySelector('[name="partyDamage"]');
  const defenseInput = root.querySelector('[name="defense"]');
  const turnsInput = root.querySelector('[name="turns"]');
  const healthResultEl = root.querySelector('.health-calc-value');

  const applyHealthRoleSuggestions = () => {
    const role = healthRoleSelect.value;
    const bracket = healthBracketSelect.value;
    defenseInput.value = maxDefenseByRoleAndBracket[role]?.[bracket] ?? defenseInput.value;
    turnsInput.value = expectedHitsToKillByRole[role] ?? turnsInput.value;
    recalculateHealth();
  };
  const recalculateHealth = () => {
    const partyDamage = Number(partyDamageInput.value) || 0;
    const defense = Number(defenseInput.value) || 0;
    const turns = Number(turnsInput.value) || 0;
    const healthValue = Math.max(0, (partyDamage - defense) * turns);
    healthResultEl.textContent = `${healthValue} (H = (${partyDamage} − ${defense}) × ${turns})`;
  };
  healthRoleSelect.addEventListener('change', applyHealthRoleSuggestions);
  healthBracketSelect.addEventListener('change', applyHealthRoleSuggestions);
  partyDamageInput.addEventListener('input', recalculateHealth);
  defenseInput.addEventListener('input', recalculateHealth);
  turnsInput.addEventListener('input', recalculateHealth);
  recalculateHealth();

  // --- Recharge tab --- (declared before Damage below, since Damage's initial
  // calculation call reaches into recalculateRecharge() to keep N/V in step; a
  // "const" referenced before its own declaration line has run throws instead of
  // just being undefined, which was silently aborting the rest of this render
  // callback — including the Reference tab's role-picker binding at the very end).
  const rechargeNInput = root.querySelector('[name="rechargeN"]');
  const rechargeVInput = root.querySelector('[name="rechargeV"]');
  const rechargeTurnsSelect = root.querySelector('[name="rechargeTurns"]');
  const rechargeResultEl = root.querySelector('.recharge-calc-value');
  function recalculateRecharge() {
    const N = Math.max(1, Number(rechargeNInput.value) || 1);
    const V = Math.max(1, Number(rechargeVInput.value) || 1);
    const turns = Number(rechargeTurnsSelect.value);
    const diceCount = Math.max(1, 2 * N + rechargeOffsetByTurns[turns]);
    rechargeResultEl.textContent = `${diceCount}d${V}`;
  }
  rechargeNInput.addEventListener('input', recalculateRecharge);
  rechargeVInput.addEventListener('input', recalculateRecharge);
  rechargeTurnsSelect.addEventListener('change', recalculateRecharge);
  recalculateRecharge();

  // --- Damage tab ---
  const damageRoleSelect = root.querySelector('[name="damageRole"]');
  const damageBracketSelect = root.querySelector('[name="damageBracket"]');
  const highestDefenseInput = root.querySelector('[name="highestDefense"]');
  const damageResultEl = root.querySelector('.damage-calc-value');

  const recalculateDamage = () => {
    const role = damageRoleSelect.value;
    const bracket = damageBracketSelect.value;
    const highestDefense = Number(highestDefenseInput.value) || 0;
    const entry = majorActionDamageByRoleAndBracket[role][bracket];
    const baseline = highestDefense + entry.baselineOffset;
    damageResultEl.textContent = baseline ? `${entry.dice} + ${baseline}` : entry.dice;
    // Keep the Recharge tab's N/V in step with the current Major Action dice, so
    // switching to it already reflects this creature — still fully editable there.
    const diceMatch = entry.dice.match(/^(\d+)d(\d+)$/i);
    if (diceMatch) {
      rechargeNInput.value = diceMatch[1];
      rechargeVInput.value = diceMatch[2];
      recalculateRecharge();
    }
  };
  damageRoleSelect.addEventListener('change', recalculateDamage);
  damageBracketSelect.addEventListener('change', recalculateDamage);
  highestDefenseInput.addEventListener('input', recalculateDamage);
  recalculateDamage();

  // --- Reference tab: Major Action Damage role picker ---
  const referenceDamageRoleSelect = root.querySelector('.reference-damage-role');
  const referenceDamageTableHolder = root.querySelector('.reference-damage-table-holder');
  referenceDamageRoleSelect.addEventListener('change', () => {
    referenceDamageTableHolder.innerHTML = majorActionDamageTableHtml(referenceDamageRoleSelect.value);
  });
});

dialog.render(true);
