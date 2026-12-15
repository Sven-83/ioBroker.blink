/*
 * Validation of the instance config.
 */

import { isIP } from 'node:net';
import { basename, isAbsolute } from 'node:path';

/**
 * Polling interval limits in seconds. Blink wakes battery cameras for some requests,
 * so the default stays moderate (audit B.11.16).
 */
export const POLL_DEFAULT_S = 60;
export const POLL_MIN_S = 30;
export const POLL_MAX_S = 3600;

/**
 * Polling interval from the config, clamped to the allowed range.
 *
 * @param value - Value from the instance config
 */
export function pollIntervalSeconds(value: unknown): number {
    const seconds = Math.round(Number(value));
    if (!Number.isFinite(seconds) || seconds <= 0) {
        return POLL_DEFAULT_S;
    }
    return Math.min(Math.max(seconds, POLL_MIN_S), POLL_MAX_S);
}

/** Retention limits of images in hours (audit B.10.22) */
export const IMAGE_RETENTION_DEFAULT_H = 24;
export const IMAGE_RETENTION_MIN_H = 1;
export const IMAGE_RETENTION_MAX_H = 720;

/**
 * Retention period of images from the config, clamped to the allowed range.
 *
 * @param value - Value from the instance config
 */
export function imageRetentionHours(value: unknown): number {
    const hours = Math.round(Number(value));
    if (!Number.isFinite(hours) || hours <= 0) {
        return IMAGE_RETENTION_DEFAULT_H;
    }
    return Math.min(Math.max(hours, IMAGE_RETENTION_MIN_H), IMAGE_RETENTION_MAX_H);
}

/** Automatic image of all cameras: every this many weeks (0 = off). It wakes the cameras, so it stays rare */
export const AUTO_SNAPSHOT_WEEKS_DEFAULT = 2;
export const AUTO_SNAPSHOT_WEEKS_MAX = 8;
/** Day of the automatic image, 0 = Sunday ... 6 = Saturday */
export const AUTO_SNAPSHOT_DAY_DEFAULT = 6;
/** Time of the automatic image, local time */
export const AUTO_SNAPSHOT_TIME_DEFAULT = '12:00';

/**
 * Weeks between two automatic images, 0 = off.
 *
 * @param value - Value from the instance config
 */
export function autoSnapshotWeeks(value: unknown): number {
    if (value === undefined || value === null || value === '') {
        return AUTO_SNAPSHOT_WEEKS_DEFAULT;
    }
    const weeks = Math.round(Number(value));
    if (!Number.isFinite(weeks) || weeks < 0) {
        return AUTO_SNAPSHOT_WEEKS_DEFAULT;
    }
    return Math.min(weeks, AUTO_SNAPSHOT_WEEKS_MAX);
}

/**
 * Day of the week of the automatic image, 0 = Sunday ... 6 = Saturday.
 *
 * @param value - Value from the instance config
 */
export function autoSnapshotDay(value: unknown): number {
    if (value === undefined || value === null || value === '') {
        return AUTO_SNAPSHOT_DAY_DEFAULT;
    }
    const day = Number(value);
    return Number.isInteger(day) && day >= 0 && day <= 6 ? day : AUTO_SNAPSHOT_DAY_DEFAULT;
}

/**
 * Time of day of the automatic image as hours and minutes, from "HH:MM".
 *
 * @param value - Value from the instance config
 */
export function autoSnapshotTime(value: unknown): { hour: number; minute: number } {
    const match = (typeof value === 'string' ? value.trim() : '').match(/^(\d{1,2}):(\d{2})$/);
    if (match) {
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour <= 23 && minute <= 59) {
            return { hour, minute };
        }
    }
    return autoSnapshotTime(AUTO_SNAPSHOT_TIME_DEFAULT);
}

/** Limits of a live session in seconds: it keeps a battery camera awake */
export const LIVE_MAX_DEFAULT_S = 120;
export const LIVE_MAX_MIN_S = 30;
export const LIVE_MAX_MAX_S = 600;
/** Port of the live image */
export const LIVE_PORT_DEFAULT = 8766;

/**
 * Time limit of a live session from the config, clamped to the allowed range.
 * 0 means no limit: the session then ends by stop, when nobody watches any more, or when Blink ends it.
 *
 * @param value - Value from the instance config
 */
export function liveMaxSeconds(value: unknown): number {
    if (value === 0 || value === '0') {
        return 0;
    }
    const seconds = Math.round(Number(value));
    if (value === '' || value === null || !Number.isFinite(seconds) || seconds <= 0) {
        return LIVE_MAX_DEFAULT_S;
    }
    return Math.min(Math.max(seconds, LIVE_MAX_MIN_S), LIVE_MAX_MAX_S);
}

/**
 * Address of the server of the live image (audit B.10.20): this computer only, unless the user decides otherwise.
 *
 * @param value - Value from the instance config
 */
export function liveBindAddress(value: unknown): string {
    const address = typeof value === 'string' ? value.trim() : '';
    return isIP(address) ? address : '127.0.0.1';
}

/**
 * Port of the server of the live image.
 *
 * @param value - Value from the instance config
 */
export function livePort(value: unknown): number {
    const port = Math.round(Number(value));
    return Number.isInteger(port) && port >= 1024 && port <= 65535 ? port : LIVE_PORT_DEFAULT;
}

/**
 * Program to start for ffmpeg (audit B.10.21): the plain name, or the absolute path of a program called ffmpeg.
 *
 * @param value - Value from the instance config
 * @returns The program, undefined if the value is not acceptable
 */
export function ffmpegCommand(value: unknown): string | undefined {
    const path = typeof value === 'string' ? value.trim() : '';
    if (!path) {
        return 'ffmpeg';
    }
    return isAbsolute(path) && /^ffmpeg(\.exe)?$/i.test(basename(path)) ? path : undefined;
}

/** Instance that sends the battery warning */
export const NOTIFY_INSTANCE_DEFAULT = 'telegram.0';

/**
 * Instance that sends messages, like telegram.0. Empty means the default.
 *
 * @param value - Value from the instance config
 * @returns The instance, undefined if the value is not an instance name
 */
export function notifyInstance(value: unknown): string | undefined {
    const instance = typeof value === 'string' ? value.trim() : '';
    if (!instance) {
        return NOTIFY_INSTANCE_DEFAULT;
    }
    return /^[a-z0-9][a-z0-9_-]*\.\d{1,3}$/.test(instance) ? instance : undefined;
}

/**
 * Receivers of messages, separated by commas. Empty: the instance sends to all of its users.
 *
 * @param value - Value from the instance config
 */
export function notifyUsers(value: unknown): string[] {
    const text = typeof value === 'string' ? value : '';
    return [
        ...new Set(
            text
                .split(',')
                .map(user => user.trim())
                .filter(Boolean),
        ),
    ].slice(0, 10);
}

/** Largest random addition to the polling interval (audit B.11.1) */
export const POLL_JITTER_MS = 5_000;

/**
 * Delay until the next poll: the interval plus a random jitter.
 *
 * @param seconds - Polling interval
 * @param random - Random source, 0 to below 1
 */
export function pollDelayMs(seconds: number, random: () => number = Math.random): number {
    return seconds * 1000 + Math.floor(random() * POLL_JITTER_MS);
}

/**
 * Trimmed e-mail address, or undefined if it does not look like one.
 *
 * @param value - Value from the instance config
 */
export function normalizeEmail(value: unknown): string | undefined {
    const email = typeof value === 'string' ? value.trim() : '';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined;
}

/**
 * 2FA code from the config: digits only, 4 to 8 of them, otherwise undefined.
 *
 * @param value - Value from the instance config
 */
export function normalizePin(value: unknown): string | undefined {
    const pin = typeof value === 'string' ? value.replace(/\s+/g, '') : '';
    return /^\d{4,8}$/.test(pin) ? pin : undefined;
}

/**
 * A 2FA code left in the settings while a stored session is used: it is no longer needed and is removed.
 * Any non-empty value counts - a code saved before it was encrypted (before 11.11.2026) reads back as garbage.
 *
 * @param value - Configured 2FA code
 * @param sessionRestored - The stored session is used, no login waits for a code
 */
export function isUnusedPin(value: unknown, sessionRestored: boolean): boolean {
    return sessionRestored && typeof value === 'string' && value !== '';
}

/** Environment variable that points the client to a local fake cloud (integration test only) */
export const TEST_ORIGIN_ENV = 'BLINK_TEST_ORIGIN';

/**
 * Origin for the integration test. Only plain http on the loopback address is accepted,
 * so the variable can never send credentials or tokens to another host.
 *
 * @param value - Value of the environment variable
 */
export function testOrigin(value: string | undefined): string | undefined {
    return value && /^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(value) ? value : undefined;
}
