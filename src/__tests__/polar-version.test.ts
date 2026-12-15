/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';

// LAC-10286: both Polar callers must pin the API version.
const fetchMock = jest.fn();

jest.mock('electron', () => ({
	BrowserWindow: { getAllWindows: () => [] },
	net: {
		isOnline: () => true,
		fetch: (...args: unknown[]) => fetchMock(...args),
	},
}));
jest.mock('electron-log', () => ({
	info: jest.fn(),
	warn: jest.fn(),
	error: jest.fn(),
}));
jest.mock('../main/store', () => ({ get: jest.fn(), set: jest.fn() }));

test('license activation sends Polar-Version', async () => {
	fetchMock.mockResolvedValue({ ok: false, status: 404, text: async () => '' });
	const { activateLicense } = require('../main/license');

	await activateLicense('XOVER-TEST');

	expect(fetchMock.mock.calls[0][1].headers['Polar-Version']).toBe('2026-10');
});

test('checkout key lookup sends Polar-Version', () => {
	const source = fs.readFileSync(
		path.join(__dirname, '../../checkout/api/key.js'),
		'utf8',
	);
	expect(source).toContain("'Polar-Version': '2026-10'");
});
