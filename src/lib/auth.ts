/**
 * Email one-time-code sign-in. Milestone 1 runs on the phone only; milestone 3 swaps these
 * two calls for Supabase (signInWithOtp / verifyOtp) without changing the screens.
 */
export async function requestCode(email: string): Promise<void> {
  void email;
}

export async function verifyCode(email: string, code: string): Promise<boolean> {
  void email;
  return /^\d{6}$/.test(code);
}
