import { SpectralWheel } from '@/ui/SpectralWheel';
import { lazy, Suspense, useEffect } from 'react';
import { useRoute } from '@/shared/router';
import { useVoyager } from '@/shared/store';
import { TopBar } from '@/ui/TopBar';
import { Loading } from '@/ui/components';
import { environmentMeta, isEnvironment } from '@/shared/environments';
import { HeroShell } from '@/ui/heroes/HeroShell';
import { shellTab } from '@/ui/heroes/copy';

const Landing = lazy(() => import('@/modes/landing/Landing'));
const PeriodicTable = lazy(() => import('@/modes/atomic/periodic-table/PeriodicTable'));
const ElementView = lazy(() => import('@/modes/atomic/atoms/ElementView'));
const MoleculeView = lazy(() => import('@/modes/atomic/molecules/MoleculeView'));
const CosmicView = lazy(() => import('@/modes/cosmic/solar-system/CosmicView'));
const LaboratoryView = lazy(() => import('@/modes/atomic/laboratory/LaboratoryView'));
const SandboxView = lazy(() => import('@/modes/cosmic/sandbox/SandboxView'));
const StarsView = lazy(() => import('@/modes/cosmic/star-systems/StarsView'));
const HrView = lazy(() => import('@/modes/cosmic/star-systems/HrView'));
const PlanetsView = lazy(() => import('@/modes/cosmic/star-systems/PlanetsView'));
const RelativityView = lazy(() => import('@/modes/cosmic/relativity/RelativityView'));
const CompactView = lazy(() => import('@/modes/cosmic/compact/CompactView'));
const LensingView = lazy(() => import('@/modes/cosmic/lensing/LensingView'));
const GalaxiesView = lazy(() => import('@/modes/cosmic/galaxies/GalaxiesView'));
const NebulaeView = lazy(() => import('@/modes/cosmic/nebulae/NebulaeView'));
const UniverseView = lazy(() => import('@/modes/cosmic/universe/UniverseView'));
const LadderView = lazy(() => import('@/modes/cosmic/universe/LadderView'));
const CmbView = lazy(() => import('@/modes/cosmic/universe/CmbView'));
const DarkMatterView = lazy(() => import('@/modes/cosmic/universe/DarkMatterView'));
const GwView = lazy(() => import('@/modes/cosmic/universe/GwView'));
const NotebookView = lazy(() => import('@/ui/NotebookView'));
const ScaleView = lazy(() => import('@/modes/scale/ScaleView'));
// Expansion W4: concepts and simulations join the relationship graph only when Relationships opens (user
// decision 2026-12-13), so the knowledge chunk stays out of the main bundle. registerKnowledgeEntities is idempotent.
const RelationsView = lazy(() => Promise.all([
  import('@/modes/relations/RelationsView'),
  import('@/shared/knowledge').then((k) => k.registerKnowledgeEntities()),
]).then(([view]) => view));
const WaveLab = lazy(() => import('@/modes/spectral/laboratory/WaveLab'));
const SpectralAtlas = lazy(() => import('@/modes/spectral/atlas/SpectralAtlas'));
const FieldsView = lazy(() => import('@/modes/spectral/fields/FieldsView'));
const CompareView = lazy(() => import('@/modes/spectral/compare/CompareView'));
const AntennaView = lazy(() => import('@/modes/spectral/antennas/AntennaView'));
const RfView = lazy(() => import('@/modes/spectral/rf/RfView'));
const RoomView = lazy(() => import('@/modes/spectral/room/RoomView'));
const ModulationView = lazy(() => import('@/modes/spectral/modulation/ModulationView'));
const AcousticsView = lazy(() => import('@/modes/spectral/acoustics/AcousticsView'));
const AudioView = lazy(() => import('@/modes/spectral/audio/AudioView'));
const RoomAcousticsView = lazy(() => import('@/modes/spectral/roomacoustics/RoomAcousticsView'));
const OpticsView = lazy(() => import('@/modes/spectral/optics/OpticsView'));
const WaveOpticsView = lazy(() => import('@/modes/spectral/waveoptics/WaveOpticsView'));
const PolarisationView = lazy(() => import('@/modes/spectral/polarisation/PolarisationView'));
const SpectroscopyView = lazy(() => import('@/modes/spectral/spectroscopy/SpectroscopyView'));
const ThermalView = lazy(() => import('@/modes/spectral/thermal/ThermalView'));
const CameraView = lazy(() => import('@/modes/spectral/camera/CameraView'));
const TelescopesView = lazy(() => import('@/modes/spectral/telescopes/TelescopesView'));
const AtmosphereView = lazy(() => import('@/modes/spectral/atmosphere/AtmosphereView'));
const UniverseMapView = lazy(() => import('@/modes/cosmic/universe-map/UniverseMapView'));
const SourcesView = lazy(() => import('@/ui/SourcesView'));
const ExploreView = lazy(() => import('@/modes/explore/ExploreView'));
const MaterialsView = lazy(() => import('@/modes/atomic/materials/MaterialsView'));
const PhasesView = lazy(() => import('@/modes/atomic/phases/PhasesView'));
const ReactionsView = lazy(() => import('@/modes/atomic/reactions/ReactionsView'));
const LifeAtlasView = lazy(() => import('@/modes/biologic/atlas/LifeAtlasView'));
const BiomoleculesView = lazy(() => import('@/modes/biologic/molecules/BiomoleculesView'));
const ProteinsView = lazy(() => import('@/modes/biologic/proteins/ProteinsView'));
const CellsView = lazy(() => import('@/modes/biologic/cells/CellsView'));
const MembranesView = lazy(() => import('@/modes/biologic/membranes/MembranesView'));
const TransportView = lazy(() => import('@/modes/biologic/transport/TransportView'));
const PlantsView = lazy(() => import('@/modes/biologic/plants/PlantsView'));
const BodyView = lazy(() => import('@/modes/biologic/body/BodyView'));
const MovementView = lazy(() => import('@/modes/biologic/movement/MovementView'));
const CirculationView = lazy(() => import('@/modes/biologic/circulation/CirculationView'));
const NervesView = lazy(() => import('@/modes/biologic/nerves/NervesView'));
const SystemsView = lazy(() => import('@/modes/biologic/systems/SystemsView'));
const ZoomView = lazy(() => import('@/modes/biologic/zoom/ZoomView'));
const SensesView = lazy(() => import('@/modes/biologic/senses/SensesView'));
const ImagingView = lazy(() => import('@/modes/biologic/imaging/ImagingView'));
const ParticlesView = lazy(() => import('@/modes/atomic/particles/ParticlesView'));
const QuantumView = lazy(() => import('@/modes/atomic/quantum/QuantumView'));
const NucleiView = lazy(() => import('@/modes/atomic/nuclei/NucleiView'));
const ScaleChainView = lazy(() => import('@/modes/atomic/scale/ScaleView')); // Phase 30
const PlasmaView = lazy(() => import('@/modes/cosmic/plasma/PlasmaView'));
const GrTestsView = lazy(() => import('@/modes/cosmic/relativity/GrTestsView'));
const ModelsView = lazy(() => import('@/modes/cosmic/universe/ModelsView'));
const LogicView = lazy(() => import('@/modes/engineering/logic/LogicView'));
const SemiconductorsView = lazy(() => import('@/modes/engineering/semiconductors/SemiconductorsView'));
const ChipsView = lazy(() => import('@/modes/engineering/chips/ChipsView'));
const ArchitectureView = lazy(() => import('@/modes/engineering/architecture/ArchitectureView'));
const InformationView = lazy(() => import('@/modes/engineering/information/InformationView'));
const NetworkView = lazy(() => import('@/modes/engineering/network/NetworkView'));
const DataCentresView = lazy(() => import('@/modes/engineering/datacentres/DataCentresView'));
const ProductionView = lazy(() => import('@/modes/engineering/production/ProductionView'));
const AiView = lazy(() => import('@/modes/engineering/ai/AiView'));
const MachinesView = lazy(() => import('@/modes/engineering/machines/MachinesView'));
const SpaceView = lazy(() => import('@/modes/engineering/space/SpaceView'));
const AtmosphereStructureView = lazy(() => import('@/modes/meteorology/structure/StructureView'));
const MoistAirView = lazy(() => import('@/modes/meteorology/air/MoistAirView'));
const RadiationView = lazy(() => import('@/modes/meteorology/radiation/RadiationView'));
const MotionView = lazy(() => import('@/modes/meteorology/motion/MotionView'));
const StormsView = lazy(() => import('@/modes/meteorology/storms/StormsView'));
const AtlasView = lazy(() => import('@/modes/meteorology/atlas/AtlasView'));
const ClimatesView = lazy(() => import('@/modes/meteorology/climates/ClimatesView'));
const RecordsView = lazy(() => import('@/modes/meteorology/records/RecordsView'));
const OceansView = lazy(() => import('@/modes/meteorology/oceans/OceansView'));
const DeepTimeView = lazy(() => import('@/modes/meteorology/deeptime/DeepTimeView'));
const HumanView = lazy(() => import('@/modes/meteorology/human/HumanView'));
const FutureView = lazy(() => import('@/modes/meteorology/future/FutureView'));
const EnvSandboxView = lazy(() => import('@/modes/meteorology/sandbox/SandboxView'));
const ValidationView = lazy(() => import('@/modes/meteorology/validation/ValidationView'));
const IceAgesView = lazy(() => import('@/modes/meteorology/iceages/IceAgesView'));
const PlanetsWeatherView = lazy(() => import('@/modes/meteorology/planets/PlanetsView'));
const EngSystemsView = lazy(() => import('@/modes/engineering/systems/SystemsView'));
const IndexView = lazy(() => import('@/modes/index/IndexView'));
const SimView = lazy(() => import('@/modes/sim/SimView'));
const Librarian = lazy(() => import('@/ui/Librarian'));
// Phase 31: the four interdisciplinary environments share one hub/router component (src/modes/environments)
const NewsView = lazy(() => import('@/modes/news/NewsView'));
const EnvironmentView = lazy(() => import('@/modes/environments/EnvironmentView'));

export default function App() {
  const { path } = useRoute();
  const { reducedMotion, highContrast } = useVoyager((s) => s.settings);
  const mode = path[0] ?? 'landing';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('.search input')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.title = mode === 'atomic' ? 'Atomic · Voyager Ventures' : mode === 'cosmic' ? 'Cosmic · Voyager Ventures' : mode === 'spectral' ? 'Spectral · Voyager Ventures' : mode === 'biologic' ? 'Biologic · Voyager Ventures' : mode === 'engineering' ? 'Engineering · Voyager Ventures' : mode === 'meteorology' ? 'Meteorology · Voyager Ventures' : mode === 'scale' ? 'Scale · Voyager Ventures' : mode === 'relations' ? 'Relationships · Voyager Ventures' : mode === 'index' ? 'Index · Voyager Ventures' : mode === 'sim' ? 'Simulation · Voyager Ventures' : mode === 'explore' ? 'Data explorer · Voyager Ventures' : mode === 'news' ? 'Science news · Voyager Ventures' : isEnvironment(mode) ? `${environmentMeta(mode).title} · Voyager Ventures` : 'Voyager Ventures';
  }, [mode]);

  let view;
  if (mode === 'atomic') {
    if (path[1] === 'element' && path[2]) view = <ElementView Z={Number(path[2])} />;
    else if (path[1] === 'molecules') view = <MoleculeView id={path[2] ?? null} />;
    else if (path[1] === 'lab') view = <LaboratoryView />;
    else if (path[1] === 'reactions') view = <ReactionsView id={path[2] ?? null} />;
    else if (path[1] === 'materials') view = <MaterialsView id={path[2] ?? null} />;
    else if (path[1] === 'phases') view = <PhasesView tab={path[2] ?? null} />;
    else if (path[1] === 'particles') view = <ParticlesView />;
    else if (path[1] === 'quantum') view = <QuantumView />;
    else if (path[1] === 'nuclei') view = <NucleiView />;
    else if (path[1] === 'scale') view = <ScaleChainView />;
    else view = <PeriodicTable />;
  } else if (mode === 'cosmic') view = path[1] === 'map' ? <UniverseMapView /> : path[1] === 'plasma' ? <PlasmaView /> : path[1] === 'grtests' ? <GrTestsView /> : path[1] === 'models' ? <ModelsView /> : path[1] === 'sandbox' ? <SandboxView /> : path[1] === 'relativity' ? <RelativityView /> : path[1] === 'compact' ? <CompactView /> : path[1] === 'lensing' ? <LensingView /> : path[1] === 'galaxies' ? <GalaxiesView /> : path[1] === 'nebulae' ? <NebulaeView /> : path[1] === 'universe' ? <UniverseView /> : path[1] === 'ladder' ? <LadderView /> : path[1] === 'cmb' ? <CmbView /> : path[1] === 'darkmatter' ? <DarkMatterView /> : path[1] === 'gw' ? <GwView /> : path[1] === 'stars' ? (path[2] === 'hr' ? <HrView /> : path[2] === 'planets' ? <PlanetsView /> : <StarsView />) : <CosmicView focusId={path[1] ?? 'sun'} />;
  else if (mode === 'spectral') view = path[1] === 'camera' ? <CameraView /> : path[1] === 'lab' ? <WaveLab /> : path[1] === 'fields' ? <FieldsView /> : path[1] === 'compare' ? <CompareView /> : path[1] === 'antennas' ? <AntennaView /> : path[1] === 'rf' ? <RfView /> : path[1] === 'room' ? <RoomView /> : path[1] === 'modulation' ? <ModulationView /> : path[1] === 'acoustics' ? <AcousticsView /> : path[1] === 'audio' ? <AudioView /> : path[1] === 'roomacoustics' ? <RoomAcousticsView /> : path[1] === 'optics' ? <OpticsView /> : path[1] === 'waveoptics' ? <WaveOpticsView /> : path[1] === 'polarisation' ? <PolarisationView /> : path[1] === 'spectroscopy' ? <SpectroscopyView /> : path[1] === 'thermal' ? <ThermalView /> : path[1] === 'telescopes' ? <TelescopesView /> : path[1] === 'atmosphere' ? <AtmosphereView /> : <SpectralAtlas />;
  else if (mode === 'biologic') view = path[1] === 'molecules' ? <BiomoleculesView /> : path[1] === 'proteins' ? <ProteinsView /> : path[1] === 'cells' ? <CellsView /> : path[1] === 'membranes' ? <MembranesView /> : path[1] === 'transport' ? <TransportView /> : path[1] === 'plants' ? <PlantsView /> : path[1] === 'body' ? <BodyView /> : path[1] === 'movement' ? <MovementView /> : path[1] === 'circulation' ? <CirculationView /> : path[1] === 'nerves' ? <NervesView /> : path[1] === 'systems' ? <SystemsView /> : path[1] === 'zoom' ? <ZoomView /> : path[1] === 'senses' ? <SensesView /> : path[1] === 'imaging' ? <ImagingView /> : <LifeAtlasView />;
  else if (mode === 'engineering') view = path[1] === 'semiconductors' ? <SemiconductorsView /> : path[1] === 'chips' ? <ChipsView /> : path[1] === 'architecture' ? <ArchitectureView /> : path[1] === 'information' ? <InformationView /> : path[1] === 'network' ? <NetworkView /> : path[1] === 'datacentres' ? <DataCentresView /> : path[1] === 'production' ? <ProductionView /> : path[1] === 'ai' ? <AiView /> : path[1] === 'machines' ? <MachinesView /> : path[1] === 'space' ? <SpaceView /> : path[1] === 'systems' ? <EngSystemsView /> : <LogicView />;
  else if (mode === 'meteorology') view = path[1] === 'air' ? <MoistAirView /> : path[1] === 'radiation' ? <RadiationView /> : path[1] === 'motion' ? <MotionView /> : path[1] === 'storms' ? <StormsView /> : path[1] === 'atlas' ? <AtlasView /> : path[1] === 'climates' ? <ClimatesView /> : path[1] === 'records' ? <RecordsView /> : path[1] === 'planets' ? <PlanetsWeatherView /> : path[1] === 'iceages' ? <IceAgesView /> : path[1] === 'deeptime' ? <DeepTimeView /> : path[1] === 'oceans' ? <OceansView /> : path[1] === 'human' ? <HumanView /> : path[1] === 'future' ? <FutureView /> : path[1] === 'sandbox' ? <EnvSandboxView /> : path[1] === 'validation' ? <ValidationView /> : <AtmosphereStructureView />;
  else if (mode === 'notebook') view = <NotebookView />;
  else if (mode === 'scale') view = <ScaleView />;
  else if (mode === 'relations') view = <RelationsView />;
  else if (mode === 'sources') view = <SourcesView id={path[1] ?? null} />;
  else if (mode === 'index') view = <IndexView path={path} />;
  else if (mode === 'sim') view = <SimView />;
  // Phase 31 environments: #/<env>, #/<env>/<simulation or page slug>
  else if (mode === 'time') view = <EnvironmentView env="time" sub={path[1]} />;
  else if (mode === 'dimensions') view = <EnvironmentView env="dimensions" sub={path[1]} />;
  else if (mode === 'perception') view = <EnvironmentView env="perception" sub={path[1]} />;
  else if (mode === 'traditions') view = <EnvironmentView env="traditions" sub={path[1]} />;
  else if (mode === 'explore') view = <ExploreView />;
  // live science headlines: #/news (every topic), #/news/<topic>
  else if (mode === 'news') view = <NewsView topic={path[1] ?? null} />;
  else view = <Landing />;

  // fade between views: keyed by the view, not the full path, so picking a planet or an element does not remount a 3D scene
  const COSMIC_VIEWS = ['map', 'stars', 'sandbox', 'relativity', 'compact', 'lensing', 'galaxies', 'nebulae', 'universe', 'ladder', 'cmb', 'darkmatter', 'gw'];
  const viewKey = `${mode}:${mode === 'cosmic' && !COSMIC_VIEWS.includes(path[1]) ? 'solar' : mode === 'atomic' && path[1] === 'element' ? 'element' : path[1] ?? ''}`;

  return (
    <div className={`app mode-${mode} ${reducedMotion ? 'reduced-motion' : ''} ${highContrast ? 'high-contrast' : ''}`}>
      {mode !== 'landing' && <TopBar />}
      <main className="stage">
        <Suspense fallback={<Loading />}><div className="route-fade" key={viewKey}><HeroShell tab={shellTab(path)}>{view}</HeroShell></div></Suspense>
        {mode === 'spectral' && <SpectralWheel />}
      </main>
      <Suspense fallback={null}><Librarian /></Suspense>
    </div>
  );
}
