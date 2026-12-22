import AsyncStorage from '@react-native-async-storage/async-storage';

import { CONSENT_NEEDED_TEXT, PRIVACY_VERSION } from '@/config/privacy';
import { requestNutritionPlan, requestTrainingPlan } from '@/lib/api';
import { demoProfile } from '@/lib/demo';
import { deleteAllData, hasConsent, loadProfile, revokeConsent, saveConsent, saveProfile, saveTesterCode } from '@/lib/storage';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const { profile } = demoProfile(new Date());
const fetchMock = jest.fn(async () => Response.json({ error: 'Test' }, { status: 500 }));

beforeEach(async () => {
  await AsyncStorage.clear();
  fetchMock.mockClear();
  global.fetch = fetchMock as unknown as typeof fetch;
});

it('ohne Zustimmung verlässt nichts das Gerät, mit Zustimmung schon, nach Widerruf wieder nicht', async () => {
  for (const send of [requestTrainingPlan, requestNutritionPlan]) {
    await expect(send(profile)).rejects.toThrow(CONSENT_NEEDED_TEXT);
    expect(fetchMock).not.toHaveBeenCalled();
    await saveConsent(false);
    await expect(send(profile)).rejects.not.toThrow(CONSENT_NEEDED_TEXT);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await revokeConsent();
    await expect(send(profile)).rejects.toThrow(CONSENT_NEEDED_TEXT);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockClear();
  }
});

it('unter 16 nur mit den Eltern; neue Fassung der Hinweise fragt neu', async () => {
  await saveConsent(false);
  expect(await hasConsent(16)).toBe(true);
  expect(await hasConsent(15)).toBe(false);
  await saveConsent(true);
  expect(await hasConsent(15)).toBe(true);
  await AsyncStorage.setItem('fighterprep:consent:v1', JSON.stringify({ version: PRIVACY_VERSION - 1, parents: true }));
  expect(await hasConsent(30)).toBe(false);
});

it('Löschen entfernt alles von der App und nichts Fremdes; ein Fehler wird gemeldet', async () => {
  await saveProfile(profile);
  await saveTesterCode('ABCD-EFGH-JKLM');
  await saveConsent(true);
  await AsyncStorage.setItem('andere-app', 'bleibt');
  await deleteAllData();
  expect(await AsyncStorage.getAllKeys()).toEqual(['andere-app']);
  expect(await loadProfile()).toBeNull();
  expect(await hasConsent(null)).toBe(false);
  (AsyncStorage.multiRemove as jest.Mock).mockRejectedValueOnce(new Error('voll'));
  await expect(deleteAllData()).rejects.toThrow('voll');
});
