import { readFile } from 'node:fs/promises';
import process from 'node:process';

const paths = {
  app: 'src/App.tsx', indexCss: 'src/index.css', lessonType: 'src/types/lesson.ts', lessonVisual: 'src/components/lessons/LessonVisual.tsx', lessonCreator: 'src/screens/LessonCreatorScreen.tsx', actionButton: 'src/components/ActionButton.tsx', tabButton: 'src/components/TabButton.tsx', reducedMotionHook: 'src/hooks/usePrefersReducedMotion.ts', equilibrium: 'src/components/lessons/EquilibriumLab.tsx', orbit: 'src/components/lessons/OrbitLab.tsx', polyrhythm: 'src/components/lessons/PolyrhythmLab.tsx', projectile: 'src/components/lessons/ProjectileMotionLab.tsx', sorting: 'src/components/lessons/SortingLab.tsx', bayes: 'src/components/lessons/BayesLab.tsx', entropy: 'src/components/lessons/EntropyCompressionLab.tsx', network: 'src/components/lessons/NetworkDiffusionLab.tsx', population: 'src/components/lessons/PopulationMomentumLab.tsx', signal: 'src/components/lessons/SignalDetectionLab.tsx', morphology: 'src/components/lessons/MorphologyLab.tsx', color: 'src/components/lessons/ColorContextLab.tsx', repeatedGame: 'src/components/lessons/RepeatedGameLab.tsx', stickSlip: 'src/components/lessons/StickSlipLab.tsx', geometry: 'src/components/lessons/GeometryTransformLab.tsx', circuit: 'src/components/lessons/CircuitLab.tsx',
};
const recentLabNames = ['PopulationMomentumLab.tsx','SignalDetectionLab.tsx','MorphologyLab.tsx','ColorContextLab.tsx','RepeatedGameLab.tsx','EntropyCompressionLab.tsx','NetworkDiffusionLab.tsx','StickSlipLab.tsx','GeometryTransformLab.tsx','CircuitLab.tsx','BayesSequenceLab.tsx','BigOGrowthLab.tsx','BackpropNetworkLab.tsx','PayoffMatrixLab.tsx','QuestionPlanLab.tsx','EigenvectorLab.tsx','MarketTradersLab.tsx','DecisionTrapsLab.tsx','PublicKeyLab.tsx','ConsensusLab.tsx','PresentValueLab.tsx','LocalLinearizationLab.tsx','GraphSearchLab.tsx','ConfoundingLab.tsx','HarmonicBuilderLab.tsx','IndexTreeLab.tsx','HeatEngineLab.tsx','AlleleDynamicsLab.tsx','RandomWalkLab.tsx','SamplingDistributionLab.tsx','GradientDescentLab.tsx','HuffmanTreeLab.tsx','MemoTableLab.tsx','CongestionWindowLab.tsx','FloatingPointLab.tsx','OptionPayoffLab.tsx','AuctionRulesLab.tsx','EpidemicSirLab.tsx','RefractionLensLab.tsx','KeplerOrbitLab.tsx','DividerFilterLab.tsx','VotingRulesLab.tsx','QueueFlowLab.tsx','AttentionLab.tsx','MarkovChainLab.tsx','HashTableLab.tsx','FluidFlowLab.tsx','InflationLab.tsx','ErrorCorrectionLab.tsx','AbTestLab.tsx','SupplyChainLab.tsx','ColorSpaceLab.tsx','MemoryHierarchyLab.tsx','PortfolioMixLab.tsx'];
const legacyLabNames = ['BayesLab.tsx','ClickFunnelLab.tsx','CompoundGrowthLab.tsx','EnergyBalanceLab.tsx','EquilibriumLab.tsx','ExponentialGrowthLab.tsx','MemoryCurveLab.tsx','OrbitLab.tsx','PolyrhythmLab.tsx','PredatorPreyLab.tsx','ProjectileMotionLab.tsx','RetentionCurveLab.tsx','SelectionLab.tsx','SortingLab.tsx','SoundWaveLab.tsx','SupplyDemandLab.tsx','TruthTableLab.tsx'];
const toLabPath = (name) => `src/components/lessons/${name}`;
const allLabPaths = [...recentLabNames, ...legacyLabNames].map(toLabPath);
const legacyLabPaths = legacyLabNames.map(toLabPath);
const entries = await Promise.all(Object.entries(paths).map(async ([key, path]) => [key, await readFile(path, 'utf8')]));
const allLabs = await Promise.all(allLabPaths.map(async (path) => ({ path, text: await readFile(path, 'utf8') })));
const source = Object.fromEntries(entries); const failures = [];
const visualType = source.lessonType.match(/export type LessonVisualId =([\s\S]*?);/);
const registry = source.lessonVisual.match(/const visuals:[\s\S]*?= \{([\s\S]*?)\n\};/);
if (!visualType) failures.push('Could not read LessonVisualId union.');
if (!registry) failures.push('Could not read LessonVisual registry.');
const declaredIds = visualType ? [...visualType[1].matchAll(/'([^']+)'/g)].map((match) => match[1]) : [];
const registeredIds = registry ? [...registry[1].matchAll(/^\s*'([^']+)':/gm)].map((match) => match[1]) : [];
for (const id of declaredIds) { if (!registeredIds.includes(id)) failures.push(`Visual ID is missing from LessonVisual registry: ${id}`); if (!source.lessonCreator.includes(`'${id}'`)) failures.push(`Visual ID is missing from LessonCreator allowlist: ${id}`); }
for (const id of registeredIds) if (!declaredIds.includes(id)) failures.push(`Registry contains undeclared visual ID: ${id}`);
if (/\bw-screen\b/.test(source.app)) failures.push('App shell still uses w-screen and can overflow by scrollbar width.');
for (const { path, text } of allLabs) { if (!text.includes('min-w-0 max-w-full')) failures.push(`${path} is missing the mobile containment root.`); const unsafe=[...text.matchAll(/<button(?![^>]*\btype=)[^>]*>/g)]; if (unsafe.length) failures.push(`${path} has ${unsafe.length} button(s) without type="button".`); }
for (const path of legacyLabPaths) { const lab = allLabs.find((item) => item.path === path); if (!lab?.text.includes('lab-grid')) failures.push(`${path} is missing the container-responsive lab grid.`); }
const contracts=[
 ['reduced-motion baseline',source.indexCss,['@media (prefers-reduced-motion: reduce)','animation-duration: 0.01ms !important','transition-duration: 0.01ms !important']],
 ['shared action button semantics',source.actionButton,['type="button"','aria-label={label}','aria-hidden="true"','const canCollapseToIcon = responsive && Boolean(icon);',"canCollapseToIcon ? 'hidden sm:inline' : undefined"]],
 ['JavaScript reduced-motion hook',source.reducedMotionHook,["'(prefers-reduced-motion: reduce)'","mediaQuery.addEventListener('change', updatePreference)",'mediaQuery.addListener(updatePreference)']],
 ['equilibrium reduced-motion completion',source.equilibrium,['usePrefersReducedMotion','prefersReducedMotion&&playing','setStep(120)',"prefersReducedMotion?'Show equilibrium'"]],
 ['orbit reduced-motion stepping',source.orbit,['usePrefersReducedMotion','if (!playing || prefersReducedMotion) return','setPhase((value) => (value + 0.125) % 1)',"prefersReducedMotion?'Advance orbit'"]],
 ['polyrhythm reduced-motion audio',source.polyrhythm,['usePrefersReducedMotion','if(!prefersReducedMotion)setPhase(next)','visual sweep stays still for reduced motion']],
 ['projectile reduced-motion landing',source.projectile,['usePrefersReducedMotion','setPhase(1)',"prefersReducedMotion?'Show landing'"]],
 ['sorting reduced-motion completion',source.sorting,['usePrefersReducedMotion','setIndex(frames.length-1)',"prefersReducedMotion?'Finish sort'"]],
 ['shared tab button semantics',source.tabButton,['<button','type="button"','role="tab"','aria-selected={isActive}','aria-label={label}','focus-visible:ring-2']],
 ['Bayes exact posterior and accessible outcome',source.bayes,['const positiveTotal=tp+fp;','positiveTotal>0?tp/positiveTotal*100:0','role="status"','aria-live="polite"','aria-pressed={positivesOnly}','Out of 1,000 people:']],
 ['shared responsive lab grid',source.indexCss,['.lab-grid {','repeat(auto-fit, minmax(min(100%, var(--lab-grid-min)), 1fr))','.lab-grid-wide','.lab-grid-medium','.lab-grid-compact']],
 ['signal posterior denominator',source.signal,['const positiveTotal = truePositive + falsePositive;','positiveTotal > 0 ? truePositive / positiveTotal : 0','strokeDasharray=\"4 2\"']],
 ['morphology spelling rules',source.morphology,['function buildSurfaceWord','Spelling adjustment:','rewriting</button>','recyclable</button>']],
 ['independent random strategies',source.repeatedGame,['randomSeed: number','historyB, 91','historyA, 191']],
 ['stick-slip cursor-scoped events',source.stickSlip,['eventsThroughCursor','Events through cursor','stick-slip-title','baseline threshold']],
 ['geometry display translation disclosure',source.geometry,['For side-by-side comparison','geometry-title']],
 ['circuit semantics and accessibility',source.circuit,["arrangement === 'series' ? 'R1 resistor' : 'R1 branch'",'circuit-title','circuit-description']],
 ['network container responsiveness',source.network,['max-w-xl','aspect-square','flex-wrap','basis-40','min-w-[12rem]','overflow-hidden']],
 ['network accessible graphic',source.network,['<title id="network-title">','<desc id="network-description">','aria-labelledby="network-title network-description"','preserveAspectRatio="xMidYMid meet"']],
 ['network non-color status',source.network,['Activation count by step','stepCounts','role="status"','aria-live="polite"','aria-valuetext']],
 ['entropy zero-total fallback',source.entropy,['rawTotal > 0','symbols.map(() => 1 / symbols.length)']],
 ['entropy cumulative fallback',source.entropy,['symbolIndex >= 0 ? symbolIndex : symbols.length - 1']],
 ['positive dilation orientation',source.geometry,["['Angles', 'Parallel lines', 'Shape similarity', 'Orientation']"]],
];
for (const [name,text,markers] of contracts) for (const marker of markers) if (!text.includes(marker)) failures.push(`${name} is missing ${marker}`);
if (failures.length) { console.error('Learning lab validation failed:'); failures.forEach((failure)=>console.error(`- ${failure}`)); process.exit(1); }
console.log(`Learning lab validation passed: ${declaredIds.length} visual IDs and ${allLabs.length} interactive labs checked.`);
