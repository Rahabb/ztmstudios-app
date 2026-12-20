import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import path from 'path';

export { act, screen, waitFor };

export async function boot(url = '/') {
  return renderRouter(path.resolve(__dirname, '../app'), { initialUrl: url });
}

/** Screens under the top one stay mounted in a stack, so act on the last (topmost) match. */
const last = <T,>(a: T[]) => a[a.length - 1];

export async function press(testId: string) {
  await fireEvent.press(last(await screen.findAllByTestId(testId)));
}
export async function pressText(text: string | RegExp) {
  await fireEvent.press(last(await screen.findAllByText(text)));
}
export async function type(testId: string, value: string) {
  await fireEvent.changeText(last(await screen.findAllByTestId(testId)), value);
}
export async function seen(text: string | RegExp) {
  return (await screen.findAllByText(text)).length > 0;
}
export const byId = async (testId: string) => last(await screen.findAllByTestId(testId));
export const disabled = async (testId: string) => !!(await byId(testId)).props.accessibilityState?.disabled;

/** renderRouter turns on fake timers, so time is moved forward by hand. */
export const sleep = async (ms: number) => {
  await act(async () => { jest.advanceTimersByTime(ms); });
};
