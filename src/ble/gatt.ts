import { fullUUID } from "react-native-ble-plx";

export const HEART_RATE_SERVICE = fullUUID("180d");
export const HEART_RATE_MEASUREMENT = fullUUID("2a37");

export const FITNESS_MACHINE_SERVICE = fullUUID("1826");
export const INDOOR_BIKE_DATA = fullUUID("2ad2");

export const CYCLING_POWER_SERVICE = fullUUID("1818");
export const CYCLING_POWER_MEASUREMENT = fullUUID("2a63");

export type TrainerData = {
  power?: number;
  cadence?: number;
  speed?: number;
};

export type CrankData = {
  revolutions: number;
  eventTime: number;
};

export type CyclingPowerMeasurement = {
  power: number;
  crank?: CrankData;
};

class ByteReader {
  private readonly view: DataView;
  private offset = 0;

  constructor(bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  uint8() {
    const value = this.view.getUint8(this.offset);
    this.offset += 1;
    return value;
  }

  uint16() {
    const value = this.view.getUint16(this.offset, true);
    this.offset += 2;
    return value;
  }

  int16() {
    const value = this.view.getInt16(this.offset, true);
    this.offset += 2;
    return value;
  }

  skip(byteCount: number) {
    this.offset += byteCount;
  }
}

const isBitSet = (flags: number, bit: number) => (flags & (1 << bit)) !== 0;

export function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

export function parseHeartRateMeasurement(bytes: Uint8Array): number {
  const reader = new ByteReader(bytes);
  const flags = reader.uint8();
  const isUint16Format = isBitSet(flags, 0);
  return isUint16Format ? reader.uint16() : reader.uint8();
}

export function parseIndoorBikeData(bytes: Uint8Array): TrainerData {
  const reader = new ByteReader(bytes);
  const flags = reader.uint16();
  const data: TrainerData = {};

  const hasMoreDataFlag = isBitSet(flags, 0);
  if (!hasMoreDataFlag) data.speed = reader.uint16() / 100;
  if (isBitSet(flags, 1)) reader.skip(2);
  if (isBitSet(flags, 2)) data.cadence = reader.uint16() / 2;
  if (isBitSet(flags, 3)) reader.skip(2);
  if (isBitSet(flags, 4)) reader.skip(3);
  if (isBitSet(flags, 5)) reader.skip(2);
  if (isBitSet(flags, 6)) data.power = reader.int16();

  return data;
}

export function parseCyclingPowerMeasurement(bytes: Uint8Array): CyclingPowerMeasurement {
  const reader = new ByteReader(bytes);
  const flags = reader.uint16();
  const measurement: CyclingPowerMeasurement = { power: reader.int16() };

  if (isBitSet(flags, 0)) reader.skip(1);
  if (isBitSet(flags, 2)) reader.skip(2);
  if (isBitSet(flags, 4)) reader.skip(6);
  if (isBitSet(flags, 5)) {
    measurement.crank = { revolutions: reader.uint16(), eventTime: reader.uint16() };
  }

  return measurement;
}

const CRANK_EVENT_TICKS_PER_SECOND = 1024;

export function cadenceBetween(previous: CrankData, current: CrankData): number | null {
  const revolutions = (current.revolutions - previous.revolutions) & 0xffff;
  const ticks = (current.eventTime - previous.eventTime) & 0xffff;
  if (ticks === 0) return null;
  return (revolutions * 60 * CRANK_EVENT_TICKS_PER_SECOND) / ticks;
}
