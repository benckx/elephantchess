/*
 * Copyright (C) 2023-2026 Encelade SRL
 * Copyright (C) 2023-2026 elephantchess.io
 * Copyright (C) 2023-2026 Benoît Vleminckx (benckx)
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

class LobbyClient {

    /**
     * @param cb {function(CurrentPuzzleDto)}
     */
    getCurrentPuzzle(cb) {
        getAndHandle('/api/puzzle/current', (json) => {
            cb(new CurrentPuzzleDto(json));
        });
    }

    joinGame(gameId, cb) {
        const body = {
            'gameId': gameId,
            'source': GameJoinSource.LOBBY
        };
        postAndHandle('/api/game/join', body, (json) => {
            // noinspection JSUnresolvedReference
            cb(json.inviteeColor);
        });
    }

    /**
     * @param limit {number}
     * @param cb {function(Array<GameMetadataDto>)}
     */
    listLastPvpGames(limit, cb) {
        getAndHandle('/api/game-data/list-latest-pvp-games?limit=' + limit, (json) => {
            cb(json.entries.map((entry) => new GameMetadataDto(entry)));
        });
    }

    /**
     * @param limit {number}
     * @param cb {function(Array<GameMetadataDto>)}
     */
    listLastPvbGames(limit, cb) {
        getAndHandle('/api/game-data/list-latest-pvb-games?limit=' + limit + '&excludeAutoResigned=true', (json) => {
            cb(json.entries.map((entry) => new GameMetadataDto(entry)));
        });
    }

    /**
     * @param gameIds {Array<GameId>}
     * @param cb {function(Array<GameMetadataDto>)}
     */
    fetchLatestGamesUpdate(gameIds, cb) {
        const body = {
            gameIds: gameIds.map((gameId) => ({type: gameId.type, id: gameId.id}))
        };

        postAndHandle('/api/lobby/latest-games-update', body, (json) => {
            const entries = json.entries.map((entry) =>
                new GameMetadataDto({...entry, finalFen: entry.fen}));

            cb(entries);
        });
    }

    /**
     * @param cb {function(Array<UpcomingEventDto>)}
     */
    listUpcomingEvents(cb) {
        getAndHandle('/api/lobby/upcoming-events', (json) => {
            cb(json.events.map((event) => new UpcomingEventDto(event)));
        });
    }

    /**
     * @param cb {function(Array<SupporterEntryDto>)}
     */
    listLatestTippers(cb) {
        getAndHandle('/api/lobby/list-latest-tippers', (json) => {
            cb(json.entries.map((entry) => new SupporterEntryDto(entry)));
        });
    }

    /**
     * @param cb {function(Array<SupporterEntryDto>)}
     */
    listLatestRecurrentSupporters(cb) {
        getAndHandle('/api/lobby/list-latest-recurrent-supporters', (json) => {
            cb(json.entries.map((entry) => new SupporterEntryDto(entry)));
        });
    }

}
