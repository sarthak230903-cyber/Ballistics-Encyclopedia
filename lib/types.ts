export type FirearmCategory =
  | "Pistol"
  | "Assault Rifle"
  | "Battle Rifle"
  | "Shotgun"
  | "SMG"
  | "Sniper Rifle";

export interface BulletDrop {
  "50m": string;
  "100m": string;
  "200m": string;
  "300m": string;
  "500m": string;
}

export interface Ballistics {
  muzzleVelocity: string;
  muzzleVelocityNum: number;
  muzzleEnergy: string;
  muzzleEnergyNum: number;
  effectiveRange: string;
  effectiveRangeNum: number;
  maxRange: string;
  maxRangeNum: number;
  rateOfFire: string;
  rateOfFireNum: number;
  bulletDrop: BulletDrop;
  penetrationRating: number;
}

export interface Firearm {
  id: string;
  name: string;
  fullName: string;
  manufacturer: string;
  type: FirearmCategory;
  caliber: string;
  action: string;
  weight: string;
  weightKg: number;
  barrelLength: string;
  overallLength: string;
  magazineCapacity: string;
  magazineCapacityNum: number;
  countryOfOrigin: string;
  countryFlag: string;
  yearIntroduced: number;
  ballistics: Ballistics;
  description: string;
  usage: string[];
  imageUrl: string;
}
