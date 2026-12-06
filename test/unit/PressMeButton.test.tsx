import { render, screen, userEvent } from '@testing-library/react-native';

import App from '../../App';

// expo-updates talks to native code, so replace its hook with a controllable fake.
// `mockUpdatesState` is what useUpdates() returns; tests override fields as needed.
const defaultUpdatesState = {
  currentlyRunning: { isEmbeddedLaunch: true },
  isUpdateAvailable: false,
  isUpdatePending: false,
  isChecking: false,
  isDownloading: false,
  checkError: undefined,
};
let mockUpdatesState = { ...defaultUpdatesState };

jest.mock('expo-updates', () => ({
  useUpdates: () => mockUpdatesState,
  isEnabled: false,
  checkForUpdateAsync: jest.fn(),
  fetchUpdateAsync: jest.fn(),
  reloadAsync: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

describe('"Press Me" button', () => {
  beforeEach(() => {
    mockUpdatesState = { ...defaultUpdatesState };
  });

  it('starts with the label "Press Me"', async () => {
    await render(<App />);

    expect(screen.getByText('Press Me')).toBeOnTheScreen();
    expect(screen.queryByText('I have been pressed')).not.toBeOnTheScreen();
  });

  it('changes its label to "I have been pressed" when pressed', async () => {
    const user = userEvent.setup();
    await render(<App />);

    await user.press(screen.getByText('Press Me'));

    expect(screen.getByText('I have been pressed')).toBeOnTheScreen();
    expect(screen.queryByText('Press Me')).not.toBeOnTheScreen();
  });

  it('toggles back to "Press Me" when pressed a second time', async () => {
    const user = userEvent.setup();
    await render(<App />);

    await user.press(screen.getByText('Press Me'));
    await user.press(screen.getByText('I have been pressed'));

    expect(screen.getByText('Press Me')).toBeOnTheScreen();
  });

  it('does nothing while an update check is in progress', async () => {
    mockUpdatesState = { ...defaultUpdatesState, isChecking: true };
    const user = userEvent.setup();
    await render(<App />);

    await user.press(screen.getByText('Press Me'));

    expect(screen.getByText('Press Me')).toBeOnTheScreen();
    expect(screen.queryByText('I have been pressed')).not.toBeOnTheScreen();
  });
});
