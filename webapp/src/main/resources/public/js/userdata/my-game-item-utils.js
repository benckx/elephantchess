/*
 * Copyright (C) 2026  Encelade SRL
 * Copyright (C) 2026  elephantchess.io
 * Copyright (C) 2026  Benoît Vleminckx (benckx)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

/**
 * @param gameId {string}
 * @param isAnalyzed {boolean}
 * @returns {HTMLDivElement}
 */
function buildAnalyzedIcon(gameId, isAnalyzed) {
    const label = isAnalyzed ? 'This game is analyzed' : 'This game is not analyzed';
    const iconImg = buildImg('/images/icons/pie-chart.png', 'icon');
    iconImg.alt = label;
    iconImg.style.opacity = isAnalyzed ? '85%' : '20%';

    const div = wrapInDiv(iconImg);
    div.classList.add('analysis-indicator');
    div.id = `analyzed-${gameId}`;
    if (isAnalyzed) {
        const validIcon = buildImg('/images/icons/right-icon.png', 'analysis-valid-icon');
        validIcon.alt = '';
        div.append(validIcon);
    }
    addToolTip(div, label);
    return div;
}
