import { lazy, Suspense, useEffect, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { LessonVisualId } from '../../types/lesson';
import LessonLoadingState from './LessonLoadingState';

const ClickFunnelLab = lazy(() => import('./ClickFunnelLab'));
const RetentionCurveLab = lazy(() => import('./RetentionCurveLab'));
const SoundWaveLab = lazy(() => import('./SoundWaveLab'));
const MemoryCurveLab = lazy(() => import('./MemoryCurveLab'));
const ProjectileMotionLab = lazy(() => import('./ProjectileMotionLab'));
const EquilibriumLab = lazy(() => import('./EquilibriumLab'));
const SelectionLab = lazy(() => import('./SelectionLab'));
const BayesLab = lazy(() => import('./BayesLab'));
const SupplyDemandLab = lazy(() => import('./SupplyDemandLab'));
const SortingLab = lazy(() => import('./SortingLab'));
const PolyrhythmLab = lazy(() => import('./PolyrhythmLab'));
const EnergyBalanceLab = lazy(() => import('./EnergyBalanceLab'));
const ExponentialGrowthLab = lazy(() => import('./ExponentialGrowthLab'));
const CompoundGrowthLab = lazy(() => import('./CompoundGrowthLab'));
const OrbitLab = lazy(() => import('./OrbitLab'));
const PredatorPreyLab = lazy(() => import('./PredatorPreyLab'));
const TruthTableLab = lazy(() => import('./TruthTableLab'));
const PopulationMomentumLab = lazy(() => import('./PopulationMomentumLab'));
const SignalDetectionLab = lazy(() => import('./SignalDetectionLab'));
const MorphologyLab = lazy(() => import('./MorphologyLab'));
const ColorContextLab = lazy(() => import('./ColorContextLab'));
const RepeatedGameLab = lazy(() => import('./RepeatedGameLab'));
const EntropyCompressionLab = lazy(() => import('./EntropyCompressionLab'));
const NetworkDiffusionLab = lazy(() => import('./NetworkDiffusionLab'));
const StickSlipLab = lazy(() => import('./StickSlipLab'));
const GeometryTransformLab = lazy(() => import('./GeometryTransformLab'));
const CircuitLab = lazy(() => import('./CircuitLab'));
const BayesSequenceLab = lazy(() => import('./BayesSequenceLab'));
const BigOGrowthLab = lazy(() => import('./BigOGrowthLab'));
const BackpropNetworkLab = lazy(() => import('./BackpropNetworkLab'));
const PayoffMatrixLab = lazy(() => import('./PayoffMatrixLab'));
const QuestionPlanLab = lazy(() => import('./QuestionPlanLab'));
const EigenvectorLab = lazy(() => import('./EigenvectorLab'));
const MarketTradersLab = lazy(() => import('./MarketTradersLab'));
const DecisionTrapsLab = lazy(() => import('./DecisionTrapsLab'));
const PublicKeyLab = lazy(() => import('./PublicKeyLab'));
const ConsensusLab = lazy(() => import('./ConsensusLab'));
const PresentValueLab = lazy(() => import('./PresentValueLab'));
const LocalLinearizationLab = lazy(() => import('./LocalLinearizationLab'));
const GraphSearchLab = lazy(() => import('./GraphSearchLab'));
const ConfoundingLab = lazy(() => import('./ConfoundingLab'));
const HarmonicBuilderLab = lazy(() => import('./HarmonicBuilderLab'));
const IndexTreeLab = lazy(() => import('./IndexTreeLab'));
const HeatEngineLab = lazy(() => import('./HeatEngineLab'));
const AlleleDynamicsLab = lazy(() => import('./AlleleDynamicsLab'));
const RandomWalkLab = lazy(() => import('./RandomWalkLab'));
const SamplingDistributionLab = lazy(() => import('./SamplingDistributionLab'));
const GradientDescentLab = lazy(() => import('./GradientDescentLab'));
const HuffmanTreeLab = lazy(() => import('./HuffmanTreeLab'));
const MemoTableLab = lazy(() => import('./MemoTableLab'));
const CongestionWindowLab = lazy(() => import('./CongestionWindowLab'));
const FloatingPointLab = lazy(() => import('./FloatingPointLab'));
const OptionPayoffLab = lazy(() => import('./OptionPayoffLab'));
const AuctionRulesLab = lazy(() => import('./AuctionRulesLab'));
const EpidemicSirLab = lazy(() => import('./EpidemicSirLab'));
const RefractionLensLab = lazy(() => import('./RefractionLensLab'));
const KeplerOrbitLab = lazy(() => import('./KeplerOrbitLab'));
const DividerFilterLab = lazy(() => import('./DividerFilterLab'));
const VotingRulesLab = lazy(() => import('./VotingRulesLab'));
const QueueFlowLab = lazy(() => import('./QueueFlowLab'));
const AttentionLab = lazy(() => import('./AttentionLab'));
const MarkovChainLab = lazy(() => import('./MarkovChainLab'));
const HashTableLab = lazy(() => import('./HashTableLab'));
const FluidFlowLab = lazy(() => import('./FluidFlowLab'));
const InflationLab = lazy(() => import('./InflationLab'));
const ErrorCorrectionLab = lazy(() => import('./ErrorCorrectionLab'));
const AbTestLab = lazy(() => import('./AbTestLab'));
const SupplyChainLab = lazy(() => import('./SupplyChainLab'));
const ColorSpaceLab = lazy(() => import('./ColorSpaceLab'));
const MemoryHierarchyLab = lazy(() => import('./MemoryHierarchyLab'));
const PortfolioMixLab = lazy(() => import('./PortfolioMixLab'));

const visuals: Record<LessonVisualId, LazyExoticComponent<ComponentType>> = {
  'click-funnel': ClickFunnelLab,
  'retention-curve': RetentionCurveLab,
  'sound-wave': SoundWaveLab,
  'memory-curve': MemoryCurveLab,
  'projectile-motion': ProjectileMotionLab,
  'chemical-equilibrium': EquilibriumLab,
  'natural-selection': SelectionLab,
  'bayes-updater': BayesLab,
  'supply-demand': SupplyDemandLab,
  'sorting-algorithms': SortingLab,
  'polyrhythm': PolyrhythmLab,
  'energy-balance': EnergyBalanceLab,
  'exponential-growth': ExponentialGrowthLab,
  'compound-growth': CompoundGrowthLab,
  'orbit-motion': OrbitLab,
  'predator-prey': PredatorPreyLab,
  'truth-table': TruthTableLab,
  'population-pyramid': PopulationMomentumLab,
  'signal-detection': SignalDetectionLab,
  'morphology-builder': MorphologyLab,
  'color-context': ColorContextLab,
  'repeated-game': RepeatedGameLab,
  'entropy-compression': EntropyCompressionLab,
  'network-diffusion': NetworkDiffusionLab,
  'stick-slip': StickSlipLab,
  'geometry-transform': GeometryTransformLab,
  'electric-circuit': CircuitLab,
  'bayes-sequence': BayesSequenceLab,
  'big-o-growth': BigOGrowthLab,
  'backprop-network': BackpropNetworkLab,
  'payoff-matrix': PayoffMatrixLab,
  'question-plan': QuestionPlanLab,
  'eigen-directions': EigenvectorLab,
  'market-traders': MarketTradersLab,
  'decision-traps': DecisionTrapsLab,
  'public-key-ring': PublicKeyLab,
  'consensus-votes': ConsensusLab,
  'present-value': PresentValueLab,
  'local-linearization': LocalLinearizationLab,
  'graph-search': GraphSearchLab,
  'confounding-split': ConfoundingLab,
  'harmonic-builder': HarmonicBuilderLab,
  'index-tree': IndexTreeLab,
  'heat-engine': HeatEngineLab,
  'allele-dynamics': AlleleDynamicsLab,
  'random-walk': RandomWalkLab,
  'sampling-distribution': SamplingDistributionLab,
  'gradient-descent': GradientDescentLab,
  'huffman-tree': HuffmanTreeLab,
  'memo-table': MemoTableLab,
  'congestion-window': CongestionWindowLab,
  'floating-point': FloatingPointLab,
  'option-payoff': OptionPayoffLab,
  'auction-rules': AuctionRulesLab,
  'epidemic-sir': EpidemicSirLab,
  'refraction-lens': RefractionLensLab,
  'kepler-orbit': KeplerOrbitLab,
  'divider-filter': DividerFilterLab,
  'voting-rules': VotingRulesLab,
  'queue-flow': QueueFlowLab,
  'attention-heads': AttentionLab,
  'markov-chain': MarkovChainLab,
  'hash-table': HashTableLab,
  'fluid-flow': FluidFlowLab,
  'inflation-basket': InflationLab,
  'error-correction': ErrorCorrectionLab,
  'ab-test': AbTestLab,
  'supply-chain': SupplyChainLab,
  'color-space': ColorSpaceLab,
  'memory-hierarchy': MemoryHierarchyLab,
  'portfolio-mix': PortfolioMixLab,
};

interface LabNote {
  prediction: string;
  observation: string;
  updatedAt: number;
}

type LabNotes = Partial<Record<LessonVisualId, LabNote>>;

export default function LessonVisual({ visual }: { visual: LessonVisualId }) {
  const Visual = visuals[visual];
  const [notes, setNotes] = useLocalStorage<LabNotes>('lessonLabNotes', {});
  const note = notes[visual] || { prediction: '', observation: '', updatedAt: 0 };

  const update = (field: 'prediction' | 'observation', value: string) => {
    setNotes((current) => ({
      ...current,
      [visual]: { ...note, [field]: value, updatedAt: Date.now() },
    }));
  };

  const hasNote = Boolean(note.prediction.trim() || note.observation.trim());
  const [isNotebookOpen, setIsNotebookOpen] = useState(hasNote);

  useEffect(() => {
    if (hasNote) setIsNotebookOpen(true);
  }, [hasNote]);

  return (
    <div className="min-w-0 max-w-full space-y-4" data-lesson-lab-shell={visual}>
      <Suspense fallback={<LessonLoadingState />}>
        <div className="min-w-0 max-w-full">
          <Visual />
        </div>
      </Suspense>

      <details
        className="group rounded-2xl border border-base-300 bg-base-100"
        open={isNotebookOpen}
        onToggle={(event) => setIsNotebookOpen(event.currentTarget.open)}
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <span>Experiment notebook</span>
          <span
            className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
              hasNote
                ? 'bg-success/10 text-success'
                : 'bg-base-200 text-base-content/45'
            }`}
          >
            {hasNote ? 'Saved locally' : 'Prediction → observation'}
          </span>
        </summary>

        <div className="grid gap-4 border-t border-base-300 p-4 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Before changing controls
            </span>
            <span className="block text-sm font-semibold">What do you predict?</span>
            <textarea
              className="textarea textarea-bordered min-h-24 w-full text-sm"
              value={note.prediction}
              onChange={(event) => update('prediction', event.target.value)}
              placeholder="When I change…, I expect… because…"
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              After experimenting
            </span>
            <span className="block text-sm font-semibold">
              What changed? What stayed invariant?
            </span>
            <textarea
              className="textarea textarea-bordered min-h-24 w-full text-sm"
              value={note.observation}
              onChange={(event) => update('observation', event.target.value)}
              placeholder="I observed… The surprising part was…"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-base-content/45 sm:col-span-2">
            <span>Notes stay on this device and remain attached to this simulation.</span>
            {hasNote ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm min-h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                onClick={() =>
                  setNotes((current) => {
                    const next = { ...current };
                    delete next[visual];
                    return next;
                  })
                }
              >
                Clear notebook
              </button>
            ) : null}
          </div>
        </div>
      </details>
    </div>
  );
}
