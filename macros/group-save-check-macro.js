/**
 * Songs & Swords — Group Save / Check
 *
 * Lets the GM call for a Save or Check from Player Characters by posting a chat card
 * with a Roll button — each player clicks it themselves to roll a Save/Check for their
 * own assigned character (rather than the GM rolling on their behalf), using this
 * system's own core roll logic via game.d100System so this always matches the real
 * character sheet. A Save rolls against an Attribute chosen here; a Check is a Skill
 * Check instead (a different formula), so choosing "Check" swaps the Attribute dropdown
 * below for a Skill dropdown — each player still picks their own Attribute pairing when
 * they roll, exactly like the real sheet's own Skill Check dialog.
 *
 * Every response posts as its own chat message; a GM-only "Reveal Result" button on the
 * card tallies every response and compares the total against the Collective Threshold
 * set below.
 *
 * How the total is computed: only successful rolls contribute — a plain Success (0
 * Degrees) counts as 1 toward the total, and each additional Degree of Success adds one
 * more; failures contribute 0 (they don't subtract).
 */

if (!game.user.isGM) {
  ui.notifications.warn('Only the GM can call for a Group Save/Check.');
} else if (!game.d100System?.postGroupSaveCall || !game.d100System?.attributeLabels || !game.d100System?.skillLabels) {
  ui.notifications.error('This macro requires the Songs & Swords system to be active.');
} else {
  const attributeLabels = game.d100System.attributeLabels;
  const skillLabels = game.d100System.skillLabels;
  const attributeOptionsHtml = Object.entries(attributeLabels)
    .map(([key, label]) => `<option value="${key}">${label}</option>`)
    .join('');
  const skillOptionsHtml = Object.entries(skillLabels)
    .map(([key, label]) => `<option value="${key}">${label}</option>`)
    .join('');

  const content = `
    <form class="d100-system group-save-dialog">
      <div class="form-group">
        <label>Roll Type</label>
        <select name="mode">
          <option value="save">Save</option>
          <option value="check">Check</option>
        </select>
      </div>
      <div class="form-group" data-field="attribute">
        <label>Attribute</label>
        <select name="attributeKey">${attributeOptionsHtml}</select>
      </div>
      <div class="form-group" data-field="skill" style="display:none;">
        <label>Skill</label>
        <select name="skillKey">${skillOptionsHtml}</select>
      </div>
      <div class="form-group">
        <label title="The combined Degrees of Success the group needs to reach">Collective Threshold</label>
        <input type="number" name="threshold" value="5" min="0" />
      </div>
      <p class="group-save-hint">Posts a chat card with a Roll button for players to click themselves, and a GM-only Reveal button to tally the result once everyone's responded.</p>
    </form>
    <style>
      .group-save-dialog .form-group { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; }
      .group-save-dialog .form-group label { flex: 1 1 auto; }
      .group-save-dialog .form-group select, .group-save-dialog .form-group input { flex: 0 0 140px; }
      .group-save-hint { font-size: 0.8rem; font-style: italic; color: #94a3b8; margin: 0.5rem 0 0; }
    </style>
  `;

  // Binding is done via Hooks.on('renderDialog', ...) rather than the constructor's own
  // "render" option, matching this system's established, proven pattern for dialog
  // content (see showHudDetailDialog in system.js) rather than the option that has
  // produced unreliable results in this environment before.
  const dialog = new Dialog({
    title: 'Call for Group Save / Check',
    content,
    buttons: {
      post: {
        icon: '<i class="fas fa-bullhorn"></i>',
        label: 'Post to Chat',
        callback: async (html) => {
          const root = html?.[0] ?? html;
          const mode = root.querySelector('[name="mode"]').value;
          const attributeKey = root.querySelector('[name="attributeKey"]').value;
          const skillKey = root.querySelector('[name="skillKey"]').value;
          const threshold = Math.max(0, Number(root.querySelector('[name="threshold"]').value) || 0);
          await game.d100System.postGroupSaveCall({ mode, attributeKey, skillKey, threshold });
        }
      }
    },
    default: 'post'
  }, { classes: ['dialog', 'd100-system'] });

  const renderHookId = Hooks.on('renderDialog', (app, html) => {
    if (app !== dialog) return;
    Hooks.off('renderDialog', renderHookId);
    const root = (html?.[0] ?? html) instanceof HTMLElement ? (html[0] ?? html) : dialog.element?.[0];
    const modeSelect = root.querySelector('[name="mode"]');
    const attributeField = root.querySelector('[data-field="attribute"]');
    const skillField = root.querySelector('[data-field="skill"]');
    modeSelect.addEventListener('change', () => {
      const isCheck = modeSelect.value === 'check';
      attributeField.style.display = isCheck ? 'none' : '';
      skillField.style.display = isCheck ? '' : 'none';
    });
  });

  dialog.render(true);
}
