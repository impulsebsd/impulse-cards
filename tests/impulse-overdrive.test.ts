import { describe, expect, it } from 'vitest';
import type { Rank, Suit } from '../src/contracts/index.ts';
import { dispatchSim, scorePlayedHand, startRun } from '../src/sim/index.ts';
import type { CardInstance } from '../src/contracts/index.ts';

function ace(suit: Suit, id: string): CardInstance {
  return {
    id,
    suit,
    rank: 'Ace' as Rank,
    enhancement: 'none',
    edition: 'none',
    seal: 'none',
    permaBonus: 0,
    debuffed: false,
    faceDown: false,
    playedThisAnte: false,
  };
}

function scoringState(card: CardInstance) {
  const { state } = startRun('b_red', 1, 'IMPULSE_SCORE');
  const entered = dispatchSim(state, { type: 'SELECT_BLIND' }).state;
  entered.fullDeck = [card];
  entered.playArea = [card.id];
  entered.hand = [];
  entered.drawPile = [];
  entered.discardPile = [];
  entered.selectedCardIds = [];
  entered.jokers = [];
  return entered;
}

describe('Impulse Overdrive', () => {
  it('banks charge on a fresh hand without changing the score', () => {
    const card = ace('Spades', 'imp_quiet');
    const state = scoringState(card);
    const beforeMult = state.handLevels['High Card'].mult;
    const result = scorePlayedHand(state, [card]);
    expect(state.impulse).toBeGreaterThan(0);
    expect(state.impulse).toBeLessThan(100);
    expect(state.overdriveCount).toBe(0);
    expect(result.beats.some((b) => b.kind === 'impulse_overdrive')).toBe(false);
    expect(state.currentHandMult).toBeGreaterThanOrEqual(beforeMult);
  });

  it('erupts for X1.5 Mult and $2 once the meter fills', () => {
    const quietCard = ace('Spades', 'imp_base');
    const quiet = scoringState(quietCard);
    scorePlayedHand(quiet, [quietCard]);

    const hotCard = ace('Hearts', 'imp_hot');
    const hot = scoringState(hotCard);
    hot.impulse = 96;
    const dollarsBefore = hot.dollars;
    const result = scorePlayedHand(hot, [hotCard]);

    expect(hot.impulse).toBe(0);
    expect(hot.overdriveCount).toBe(1);
    expect(hot.dollars).toBe(dollarsBefore + 2);
    expect(hot.currentHandMult).toBeCloseTo(quiet.currentHandMult * 1.5, 5);
    expect(result.beats.some((b) => b.kind === 'impulse_overdrive' && b.xMult === 1.5)).toBe(true);
  });

  it('charges faster when the same hand is played again', () => {
    const first = ace('Clubs', 'imp_chain_a');
    const chained = scoringState(first);
    scorePlayedHand(chained, [first]);
    const banked = chained.impulse;

    const repeat = ace('Diamonds', 'imp_chain_b');
    const again = scoringState(repeat);
    again.tracking.lastPlayedHandId = 'High Card';
    scorePlayedHand(again, [repeat]);
    expect(again.impulse).toBe(banked + 6);
  });

  it('bleeds 8 impulse when a card is discarded', () => {
    const { state } = startRun('b_red', 1, 'IMPULSE_DISCARD');
    let next = dispatchSim(state, { type: 'SELECT_BLIND' }).state;
    expect(next.hand.length).toBeGreaterThan(0);
    next.impulse = 40;
    next.selectedCardIds = [next.hand[0]!];
    next = dispatchSim(next, { type: 'DISCARD_HAND' }).state;
    expect(next.impulse).toBe(32);
  });
});
