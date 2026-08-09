export interface LocationRef {
  id: string;
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  googleMapsUrl?: string;
}

export interface WeatherPolicy {
  heatThresholdC: number;
  rainConditions: string[];
}

export interface TripPackageManifest {
  schemaVersion: '1.0.0';
  tripId: string;
  revision: number;
  title: string;
  timezone: string;
  startDate: string;
  endDate: string;
  defaultCity: LocationRef;
  welcomeCopy: string;
  weatherPolicy: WeatherPolicy;
  dayIds: string[];
  nodeIds: string[];
  themeId: string;
  contentVerifiedAt: string;
}

export interface TimelineEntry {
  id: string;
  nodeId: string;
  startsAt?: string;
  endsAt?: string;
  note?: string;
}

export interface RouteSegment {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  mode: 'walk' | 'train' | 'metro' | 'bus' | 'boat' | 'taxi';
  straightLineKm: number;
  practicalMinutes: { min: number; max: number };
  color: string;
}

export interface RoutePlan {
  stops: string[];
  segments: RouteSegment[];
}

export interface DayVariant {
  id: string;
  extends?: string;
  timeline: TimelineEntry[];
  route: RoutePlan;
  replacedEntryIds?: string[];
}

export interface TripDay {
  id: string;
  date: string;
  title: string;
  highlights: string[];
  reminders: string[];
  walking: {
    distanceKm: number;
    estimatedSteps: number;
    longestOutdoorSegmentMinutes: number;
  };
  variants: {
    main: DayVariant;
    heat?: DayVariant;
    rain?: DayVariant;
  };
}

export type OperationalSchedule =
  | {
      status: 'known';
      timezone: string;
      weekly: Array<{
        weekdays: number[];
        opensAt: string;
        closesAt: string;
        lastEntryAt?: string;
      }>;
      exceptions?: Array<{ date: string; note: string }>;
      verifiedAt: string;
      sourceRefId: string;
    }
  | {
      status: 'unknown';
      reason: string;
      checkedAt: string;
      sourceRefId?: string;
    };

export interface SourceRef {
  id: string;
  url: string;
  publisher: string;
  sourceType: 'official' | 'booking' | 'map' | 'social' | 'editorial';
  checkedAt: string;
}

export type RichBlock =
  | { type: 'paragraph'; text: string; boldRanges?: Array<[number, number]> }
  | { type: 'bullets'; items: string[] }
  | { type: 'link'; label: string; url: string };

export interface MediaAsset {
  id: string;
  type: 'photo';
  role: 'hero' | 'reference' | 'souvenir';
  localPath?: string;
  remoteUrl?: string;
  sourceUrl: string;
  photographerOrOwner?: string;
  capturedAt?: string;
  aiGenerated: false;
  hasWatermark: false;
  width: number;
  height: number;
  focalPoint?: { x: number; y: number };
  alt: string;
  checksum: string;
}

export interface PhotographyCard {
  bestSpots: Array<{ position: string; direction: string }>;
  bestTime: string;
  phoneTip: string;
  caution: string;
  referenceMediaId: string;
  redNoteSourceUrl?: string;
}

export interface AudioGuide {
  id: string;
  remoteUrl: string;
  transcript: RichBlock[];
  durationSeconds: number;
  voiceStyle: 'young-female-travel-buddy';
}

interface NodeBase {
  id: string;
  kind: 'accommodation' | 'food' | 'transport' | 'attraction' | 'activity';
  title: string;
  location: LocationRef;
  heroMedia: MediaAsset[];
  notice?: RichBlock;
  summary: RichBlock[];
  sourceRefs: SourceRef[];
  verifiedAt: string;
  audio?: AudioGuide;
  photography?: PhotographyCard;
  souvenirIds?: string[];
}

export interface AccommodationNode extends NodeBase {
  kind: 'accommodation';
  checkInAt: string;
  checkOutAt: string;
  frontDeskHours?: OperationalSchedule;
  reservationRef?: string;
  luggageNotes?: string;
}

export interface FoodNode extends NodeBase {
  kind: 'food';
  operationalSchedule: OperationalSchedule;
  reservation: { required: boolean; walkIn: 'yes' | 'limited' | 'no' | 'unknown'; url?: string };
  signatureItems: string[];
  budgetYen: { min: number; max: number };
  visaAccepted: 'yes' | 'no' | 'unknown';
}

export interface TransportNode extends NodeBase {
  kind: 'transport';
  departureAt?: string;
  arrivalAt?: string;
  serviceSchedule?: OperationalSchedule;
  boardingPoint: LocationRef;
  alightingPoint: LocationRef;
  bookingUrl?: string;
  fallbackText: string;
}

export interface AttractionNode extends NodeBase {
  kind: 'attraction';
  operationalSchedule: OperationalSchedule;
  admission: {
    required: boolean;
    priceYen?: number;
    advanceBooking: 'required' | 'recommended' | 'not-needed' | 'unknown';
    bookingUrl?: string;
  };
  suggestedDurationMinutes: number;
}

export interface ActivityNode extends NodeBase {
  kind: 'activity';
  operationalSchedule: OperationalSchedule;
  startsAt?: string;
  checkInMinutesBefore?: number;
  booking: 'required' | 'recommended' | 'not-needed' | 'unknown';
  bookingUrl?: string;
  weatherDependency?: string;
  cancellationPolicy?: string;
}

export type TripNode = AccommodationNode | FoodNode | TransportNode | AttractionNode | ActivityNode;

export interface TripPackage {
  manifest: TripPackageManifest;
  days: TripDay[];
  nodes: Record<string, TripNode>;
}

export interface ValidationIssue {
  code: string;
  path: string;
  message: string;
}
