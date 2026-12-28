// Ranked ballots over three options. Every voter ranks all three, with no ties on a ballot.

export type Option = 'beach' | 'city' | 'mountains';
export type Ballot = readonly [Option, Option, Option];

export interface VoterGroup {
  ballot: Ballot;
  voters: number;
}

// Best tier first. Options in the same tier are tied.
export type Ranking = Option[][];

export const OPTIONS: Option[] = ['beach', 'city', 'mountains'];

export const totalVoters = (groups: VoterGroup[]): number =>
  groups.reduce((sum, group) => sum + group.voters, 0);

// Place 0 is the first choice.
export const placeCount = (groups: VoterGroup[], option: Option, place: number): number =>
  groups.reduce((sum, group) => sum + (group.ballot[place] === option ? group.voters : 0), 0);

export const votesFor = (groups: VoterGroup[], option: Option, rival: Option): number =>
  groups.reduce((sum, { ballot, voters }) => sum + (ballot.indexOf(option) < ballot.indexOf(rival) ? voters : 0), 0);

// 2 points for a first place and 1 point for a second place.
export const points = (groups: VoterGroup[], option: Option): number =>
  2 * placeCount(groups, option, 0) + placeCount(groups, option, 1);

// Positive when the first option is ahead.
type Comparison = (option: Option, rival: Option) => number;

const rankBy = (compare: Comparison): Ranking => {
  const sorted = [...OPTIONS].sort((a, b) => compare(b, a));
  return sorted.reduce<Ranking>((tiers, option) => {
    const last = tiers[tiers.length - 1];
    if (last && compare(last[0], option) === 0) last.push(option);
    else tiers.push([option]);
    return tiers;
  }, []);
};

// Equal first-choice counts are separated by second-choice counts.
const compareFirstChoices = (groups: VoterGroup[]): Comparison => (option, rival) =>
  placeCount(groups, option, 0) - placeCount(groups, rival, 0)
  || placeCount(groups, option, 1) - placeCount(groups, rival, 1);

export const rankByFirstChoices = (groups: VoterGroup[]): Ranking => rankBy(compareFirstChoices(groups));

export const rankByPoints = (groups: VoterGroup[]): Ranking =>
  rankBy((option, rival) => points(groups, option) - points(groups, rival));

export interface Runoff {
  eliminated: Option;
  ranking: Ranking;
}

// The option with the fewest first choices goes out. Its ballots move to their next choice.
export const runRunoff = (groups: VoterGroup[]): Runoff => {
  const compare = compareFirstChoices(groups);
  const [eliminated] = [...OPTIONS].sort(compare);
  const [a, b] = OPTIONS.filter((option) => option !== eliminated);
  const lead = votesFor(groups, a, b) - votesFor(groups, b, a);
  const finalists: Ranking = lead === 0 ? [[a, b]] : lead > 0 ? [[a], [b]] : [[b], [a]];
  return { eliminated, ranking: [...finalists, [eliminated]] };
};

export const headToHeadLead = (groups: VoterGroup[], option: Option, rival: Option): number =>
  votesFor(groups, option, rival) - votesFor(groups, rival, option);

export const headToHeadWins = (groups: VoterGroup[], option: Option): number =>
  OPTIONS.filter((rival) => rival !== option && headToHeadLead(groups, option, rival) > 0).length;

export const condorcetWinner = (groups: VoterGroup[]): Option | null =>
  OPTIONS.find((option) => headToHeadWins(groups, option) === OPTIONS.length - 1) ?? null;

// Null when the majority results do not fit into any ranking, for example because they form a cycle.
export const rankHeadToHead = (groups: VoterGroup[]): Ranking | null => {
  const ranking = rankBy((option, rival) => headToHeadWins(groups, option) - headToHeadWins(groups, rival));
  const tierOf = (option: Option) => ranking.findIndex((tier) => tier.includes(option));
  const fits = OPTIONS.every((option) => OPTIONS.every((rival) =>
    Math.sign(headToHeadLead(groups, option, rival)) === Math.sign(tierOf(rival) - tierOf(option))));
  return fits ? ranking : null;
};
